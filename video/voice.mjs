import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { access, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseEnv } from 'node:util'
import { setTimeout as wait } from 'node:timers/promises'
import ff from 'ffmpeg-ffprobe-static'
import { placeSpeech, subtitles as formatSrt } from './timing.mjs'
import { voiceLevel } from './sound.mjs'

async function apiKey() {
  for (const path of ['.env', join('..', '.env')]) {
    try {
      const { GEMINI_API_KEY, GOOGLE_API_KEY } = parseEnv(await readFile(path, 'utf8'))
      if (GEMINI_API_KEY || GOOGLE_API_KEY) return (GEMINI_API_KEY || GOOGLE_API_KEY).trim()
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  return (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim()
}

function duration(path, stream = 'v:0') {
  const seconds = Number(execFileSync(ff.ffprobePath, ['-v', 'error', '-select_streams', stream,
    '-show_entries', 'stream=duration', '-of', 'csv=p=0', path]))
  if (!(seconds > 0)) throw Error(`Missing ${stream} duration in ${path}`)
  return seconds * 1000
}

function parseSrt(srt, length) {
  const ms = time => time.replace(',', '.').split(':').reduce((n, part) => n * 60 + Number(part), 0) * 1000
  let previous = 0
  const ids = new Set()
  return srt.trim().split(/\r?\n\s*\r?\n/).map(block => {
    const [id, timing, ...lines] = block.split(/\r?\n/)
    const match = timing?.match(/^(\d{2}:[0-5]\d:[0-5]\d,\d{3}) --> (\d{2}:[0-5]\d:[0-5]\d,\d{3})$/)
    const text = lines.join(' ').replace(/\s+/g, ' ').trim()
    if (!/^\d+$/.test(id) || ids.has(id) || !match || !text || text.includes('-->')) throw Error(`Invalid SRT cue ${id}`)
    const start = Math.round(ms(match[1]))
    const end = Math.round(ms(match[2]))
    if (!(start >= previous && end > start && end <= length + 40)) throw Error(`Invalid timing for cue ${id}`)
    previous = end
    ids.add(id)
    return { id, start, end, text, caption: lines.join('\n'), music: /^\[.*\]$/.test(text) }
  })
}

async function requestGemini(request, key, seconds) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/interactions'
  if (process.platform !== 'win32') {
    return fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: request, signal: AbortSignal.timeout(seconds * 1000), redirect: 'error',
    })
  }

  // Use Windows' proxy and certificate store. Keep the key and script out of the command line.
  const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference = 'Stop'
    try {
      Add-Type -AssemblyName System.Net.Http
      $handler = [Net.Http.HttpClientHandler]::new()
      $handler.AllowAutoRedirect = $false
      $client = [Net.Http.HttpClient]::new($handler)
      $client.Timeout = [TimeSpan]::FromSeconds(${seconds})
      $client.DefaultRequestHeaders.Add('x-goog-api-key', $env:GEMINI_API_KEY)
      $reader = [IO.StreamReader]::new([Console]::OpenStandardInput(), [Text.Encoding]::UTF8)
      $body = [Net.Http.StringContent]::new($reader.ReadToEnd(), [Text.Encoding]::UTF8, 'application/json')
      $response = $client.PostAsync('${url}', $body).GetAwaiter().GetResult()
      [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
      [Console]::WriteLine([int]$response.StatusCode)
      [Console]::Write($response.Content.ReadAsStringAsync().GetAwaiter().GetResult())
    } catch {
      [Console]::Error.WriteLine($_.Exception.GetBaseException().Message)
      exit 1
    }
  `], {
    env: { ...process.env, GEMINI_API_KEY: key }, input: request, encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024, timeout: (seconds + 10) * 1000, windowsHide: true,
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(result.stderr.trim() || 'Windows HTTP request failed')
  const split = result.stdout.indexOf('\n')
  return new Response(result.stdout.slice(split + 1), { status: Number(result.stdout.slice(0, split)) })
}

export async function interaction(request, label, retry = 0) {
  const key = await apiKey()
  if (!key) throw Error('Set GEMINI_API_KEY in video\\.env before planning or recording.')
  if (key.length < 16 || !/^[!-~]+$/.test(key)) {
    throw Error('GEMINI_API_KEY looks incomplete or contains invalid characters. Paste the full Google AI Studio key.')
  }
  let response
  try {
    const long = request.response_format.type === 'text' || request.input[0]?.content?.[0]?.text?.length > 300
    response = await requestGemini(JSON.stringify(request), key, long ? 180 : 90)
  } catch (error) {
    const cause = error.cause?.code || error.code || error.message
    throw Error(`Gemini connection failed on ${label}: ${cause.replaceAll(key, '[redacted]')}`)
  }
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const error = (Array.isArray(payload) ? payload[0] : payload)?.error
    const reason = error?.details?.find(detail => detail.reason)?.reason || error?.status
    const daily = /perday|daily|per day|limit: 0\b/i.test(JSON.stringify(error))
    if (response.status === 429 && !daily && retry < 2) {
      const delay = error?.details?.find(detail => detail.retryDelay)?.retryDelay
      const seconds = Math.ceil(parseFloat(delay || response.headers.get('retry-after')) || 60) + 1
      if (seconds > 0 && seconds <= 120) {
        console.log(`Gemini rate limit on ${label}; waiting ${seconds}s before retrying`)
        await wait(seconds * 1000)
        return interaction(request, label, retry + 1)
      }
    }
    const hint = {
      400: 'Check the API key and request format.', 401: 'Check the API key.',
      403: 'Check API key restrictions and project access.', 404: `Check availability of ${request.model}.`,
      407: 'The network proxy requires authentication.',
      429: daily ? 'Daily or zero quota. Check AI Studio limits before resuming.' : 'Check quota or retry later.',
    }[response.status] ?? 'Check service availability.'
    const code = /^[A-Z_]+$/.test(reason) && !reason.includes(key) ? ` (${reason})` : ''
    throw Error(`Gemini HTTP ${response.status}${code} on ${label}. ${hint}`)
  }
  if (!payload) throw Error(`Gemini returned invalid JSON on ${label}. Check your network proxy.`)
  return payload.steps?.filter(step => step.type === 'model_output')
    .flatMap(step => step.content).findLast(part => part?.type === request.response_format.type)
}

function speechRequest({ voice, direction, ttsModel }, cue, faster) {
  const seconds = (cue.end - cue.start) / 1000
  const style = direction + (seconds ? ` Aim for ${(seconds * (faster ? 0.85 : 0.97)).toFixed(2)} seconds.` : '') +
    (faster ? ' Keep it brisk, with shorter pauses.' : '')
  const request = {
    model: ttsModel, store: false,
    input: [{ type: 'user_input', content: [{
      type: 'text', text: cue.text, annotations: [{ type: 'speech_metadata', style }],
    }] }],
    response_format: { type: 'audio', mime_type: 'audio/wav' },
    generation_config: { speech_config: [{ voice }] },
  }
  const cache = join('cache', 'gemini')
  const file = join(cache, `${createHash('sha256').update(JSON.stringify(request)).digest('hex')}.wav`)
  return { request, cache, file }
}

async function gemini(story, cue, faster) {
  const { request, file, cache } = speechRequest(story, cue, faster)
  try {
    return await readFile(file)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  if (faster && !story.allowRetakes) {
    throw Error(`Cue ${cue.id} is too long. No paid retake requested. Adjust the timing or enable allowRetakes in YAML.`)
  }
  const audio = await interaction(request, `cue ${cue.id}`)
  const wav = Buffer.from(audio?.data ?? '', 'base64')
  if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') {
    throw Error(`Gemini returned no WAV for cue ${cue.id}`)
  }
  await mkdir(cache, { recursive: true })
  await writeFile(file, wav)
  return wav
}

const mono = ['-f', 's16le', '-ar', '48000', '-ac', '1']

function pcm(input, format, filter) {
  return execFileSync(ff.ffmpegPath, ['-v', 'error', ...format, '-i', 'pipe:0', '-af', filter,
    '-ar', '48000', '-ac', '1', '-f', 's16le', 'pipe:1'], { input, maxBuffer: 32 * 1024 * 1024 })
}

// Measure the pauses before trimming or adjusting the pace. A sentence break
// inside a cue can be long too, so check each cut against the script length.
function splitReading(samples, cues, file) {
  const gaps = []
  let quiet = 0
  for (let i = 0; i + 960 <= samples.length; i += 960) {
    let energy = 0
    for (let j = i; j < i + 960; j += 2) energy += samples.readInt16LE(j) ** 2
    if (energy / 480 < 150 ** 2) quiet++
    else {
      if (quiet >= 25 && i > quiet * 960) gaps.push({ at: i - quiet * 480, quiet })
      quiet = 0
    }
  }
  const weights = cues.map(cue => cue.text.replace(/[^a-z0-9]/gi, '').length)
  const total = weights.reduce((a, b) => a + b)
  let paths = [{ at: 0, score: 0, cuts: [] }]
  for (const [i, weight] of weights.entries()) {
    const ends = i === cues.length - 1 ? [{ at: samples.length, quiet: 0 }] : gaps
    paths = ends.flatMap(({ at, quiet }) => {
      let best
      for (const path of paths) {
        const ratio = (at - path.at) / samples.length * total / weight
        if (ratio < 0.55 || ratio > 1.65) continue
        const score = path.score + Math.log(ratio) ** 2 - Math.min(quiet, 150) / 800
        if (!best || score < best.score) best = { at, score, cuts: [...path.cuts, at] }
      }
      return best ?? []
    })
  }
  if (!paths.length) throw Error(`Cannot safely separate cues ${cues[0].id}-${cues.at(-1).id}. Review cached ${file} locally.`)
  const { cuts } = paths[0]
  return cuts.map((end, i) => samples.subarray(cuts[i - 1] ?? 0, end))
}

async function batchSpeech(story, cues) {
  if (!story.ttsBatchChars || story.files || story.pacing !== 'natural') return
  const pause = '\n<long pause>\n'
  let batch = []
  async function flush() {
    const lines = batch
    batch = []
    if (lines.length < 2) return
    const id = `${lines[0].id}-${lines.at(-1).id}`
    const cue = { id, text: lines.map(line => line.text).join(pause) }
    const { file } = speechRequest(story, cue)
    console.log(`Gemini batch ${id}: ${lines.length} cues, ${cue.text.length} characters (${file})`)
    const wav = await gemini(story, cue)
    const parts = splitReading(pcm(wav, ['-f', 'wav'], 'anull'), lines, file)
    for (const [i, line] of lines.entries()) {
      const output = execFileSync(ff.ffmpegPath, ['-v', 'error', ...mono, '-i', 'pipe:0', '-f', 'wav', 'pipe:1'],
        { input: parts[i], maxBuffer: 32 * 1024 * 1024 })
      await writeFile(line.file, output)
    }
  }
  for (const cue of cues) {
    const scene = story.scenes?.[Number(cue.id) - 1]
    if (cue.music || scene?.pronunciation || scene?.ttsModel || scene?.splice) {
      await flush()
      continue
    }
    const { file } = speechRequest(story, { text: cue.text })
    try {
      await access(file)
      continue
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    if (batch.reduce((n, line) => n + line.text.length + pause.length, cue.text.length) > story.ttsBatchChars) await flush()
    batch.push({ ...cue, file })
  }
  await flush()
}

function evenPhrasing(samples) {
  // Measure 10 ms frames of 48 kHz mono PCM. Only shorten the middle of
  // sustained quiet gaps, keeping the consonants on either side intact.
  const frame = 960
  const parts = []
  let quiet = 0
  let offset = 0
  let saved = 0
  for (let i = 0; i + frame <= samples.length; i += frame) {
    let energy = 0
    for (let j = i; j < i + frame; j += 2) energy += samples.readInt16LE(j) ** 2
    if (energy / 480 < 260 ** 2) {
      quiet++
      continue
    }
    if (quiet >= 24 && i > quiet * frame) {
      const end = i - (quiet - 8) * frame
      parts.push(samples.subarray(offset, end))
      offset = i - 8 * frame
      saved += offset - end
    }
    quiet = 0
  }
  if (!saved) return samples
  // Spend some of the recovered pause on the final phrase, preserving pitch.
  const tail = samples.subarray(offset)
  const rate = Math.max(0.92, tail.length / (tail.length + saved))
  parts.push(pcm(tail, mono, `atempo=${rate}`))
  return Buffer.concat(parts)
}

function spliceSpeech(samples, source, { startMs, endMs, replaceStartMs, replaceEndMs }) {
  // Trimmed mono PCM has 96 bytes per millisecond. Join at quiet consonant boundaries.
  if (!source || endMs * 96 > source.length || replaceEndMs * 96 > samples.length) {
    throw Error('Speech splice does not fit the recorded lines')
  }
  const insert = source.subarray(startMs * 96, endMs * 96)
  const faded = pcm(insert, mono, `afade=t=in:d=0.003,afade=t=out:st=${(endMs - startMs - 3) / 1000}:d=0.003`)
  return Buffer.concat([samples.subarray(0, replaceStartMs * 96), faded, samples.subarray(replaceEndMs * 96)])
}

async function fit(story, cue, readings, faster = false) {
  const natural = story.pacing === 'natural'
  const scene = story.scenes?.[Number(cue.id) - 1]
  const matches = scene && (scene.spoken ?? scene.caption.replace(/\s+/g, ' ')) === cue.text
  const hint = matches && scene.pronunciation
  const reading = {
    ...story,
    ttsModel: matches && scene.ttsModel ? scene.ttsModel : story.ttsModel,
    direction: hint ? `${story.direction} ${hint}` : story.direction,
  }
  const wav = story.files ? await readFile(join('audio', story.slug, story.files, `${cue.id}.wav`)) :
    await gemini(reading, natural ? { id: cue.id, text: cue.text } : cue, faster)
  // Batch cuts already sit in pauses. Preserve quiet syllables and the
  // original phrase timing that the director uses to cue gestures.
  const preserve = natural && story.ttsBatchChars > 0
  const trim = preserve
    ? 'silenceremove=start_periods=1:start_threshold=-62dB:start_silence=0.15,areverse'
    : 'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.04,areverse'
  let samples = pcm(wav, ['-f', 'wav'], `${trim},${trim}`)
  if (!samples.length) throw Error(`Silent narration for cue ${cue.id}`)
  if (!story.files && natural && matches) {
    if (story.scenes.some(s => s.splice?.fromCue === Number(cue.id))) readings.set(Number(cue.id), samples)
    if (scene.splice?.voice === story.voice) samples = spliceSpeech(samples, readings.get(scene.splice.fromCue), scene.splice)
  }
  if (natural && !preserve) samples = evenPhrasing(samples)
  if (story.speechRate !== 1) samples = pcm(samples, mono, `atempo=${story.speechRate}`)
  if (natural) return samples
  const limit = cue.end ? (cue.end - cue.start) * 96 : Infinity // 48 kHz, mono, 16-bit
  if (samples.length > (limit - 96 * 40) * 1.12) {
    // Quiet room tone can survive the first trim. Keep a margin around the speech.
    const edges = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08,areverse'
    const shorter = pcm(samples, mono, `${edges},${edges}`)
    if (shorter.length) samples = shorter
  }
  if (samples.length > limit) {
    const rate = samples.length / (limit - 96 * 40)
    if (rate > 1 && rate <= 1.12) {
      samples = pcm(samples, mono, `atempo=${rate}`)
    }
    if (samples.length > limit) {
      if (!story.files && !faster) return fit(story, cue, readings, true)
      throw Error(`Cue ${cue.id} is too long. Supply a quicker reading rather than clipping speech.`)
    }
  }
  return samples
}

export async function narrateScenes(story, work) {
  const scenes = story.outro ? [...story.scenes, story.outro] : story.scenes
  await batchSpeech(story, scenes.map((scene, i) => ({
    id: i + 1, music: !!scene.duration, text: scene.spoken ?? scene.caption.replace(/\s+/g, ' '),
  })))
  const readings = new Map()
  for (const [index, scene] of scenes.entries()) {
    if (scene.duration) continue
    const text = scene.spoken ?? scene.caption.replace(/\s+/g, ' ')
    const samples = await fit(story, { id: index + 1, text, start: 0, end: scene.speechMs }, readings)
    scene.pcm = join(work, `${index}.pcm`)
    await writeFile(scene.pcm, pcm(samples, mono, voiceLevel))
    scene.speech = Math.ceil(samples.length / 96)
    scene.duration = Math.max(scene.speechMs ?? 0, scene.speech) + (scene.leadMs ?? 0) + (index === 0 ? 850 : 550)
    if (scene === story.outro) scene.duration += 1200
    if (scene.maxMs && scene.duration > scene.maxMs) throw Error(`Speech exceeds maxMs for ${scene.action}`)
  }
}

async function mix(story, work, lines, cues, length, output) {
  await batchSpeech(story, cues)
  const movie = `${story.base}.mp4`
  const inputs = ['-i', movie]
  const filters = []
  const readings = new Map()
  for (const cue of lines) {
    console.log(`Cue ${cue.id}: ${cue.text}`)
    const file = join(work, `${cue.id}.pcm`)
    const samples = await fit(story, cue, readings)
    cue.speech = Math.ceil(samples.length / 96)
    await writeFile(file, samples)
    inputs.push(...mono, '-i', file)
  }
  if (story.pacing === 'natural') placeSpeech(cues, Math.floor(length))
  for (const [i, cue] of lines.entries()) {
    filters.push(`[${i + 1}:a]${voiceLevel},aresample=48000,` +
      `pan=stereo|c0=c0|c1=c0,adelay=${cue.start}:all=1[v${i}]`)
  }
  // The approved mix contains the old voice. Keep only explicitly labelled listening intervals.
  const music = cues.filter(cue => cue.music).map(({ start, end }) =>
    `gte(t,${start / 1000})*lt(t,${end / 1000})`).join('+') || '0'
  const isolate = `aeval=exprs='val(ch)*(${music})':c=same`
  // The exported listening passages already include the approved music level.
  filters.push(`[0:a]${isolate}[music]`,
    `[music]${lines.map((_, i) => `[v${i}]`).join('')}amix=inputs=${lines.length + 1}:duration=first:normalize=0[mix]`)
  const result = join(work, 'review.mp4')
  execFileSync(ff.ffmpegPath, ['-v', 'error', ...inputs, '-filter_complex', filters.join(';'),
    '-map', '0:v:0', '-map', '[mix]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-movflags', '+faststart', result], { stdio: 'inherit' })
  if (Math.abs(duration(result) - length) > 1 || Math.abs(duration(result, 'a:0') - length) > 100) {
    throw Error('The new soundtrack and picture do not match')
  }
  await copyFile(result, `${output}.mp4`)
  if (story.pacing === 'natural') await writeFile(`${output}.en.srt`, formatSrt(cues))
  else if (output !== story.base) await copyFile(`${story.base}.en.srt`, `${output}.en.srt`)
  console.log(`Ready for review: ${output}.mp4`)
}

export async function audition(story, [provider = 'gemini', name, option, ...extra], replace) {
  if (!['script', 'gemini', 'files'].includes(provider) || (name && !/^[a-zA-Z0-9_-]+$/.test(name)) ||
      (provider === 'files' && !name) || (provider === 'script' && name) ||
      (option && (provider !== 'gemini' || option !== '--sample')) || extra.length) {
    throw Error('Usage: npm run voice -- <slug> script | gemini [voice] [--sample] | files <name>')
  }
  const { base: source, direction } = story
  const movie = `${source}.mp4`
  const subtitles = `${source}.en.srt`
  if (provider === 'files') story.files = name
  else if (name) story.voice = name
  const length = provider === 'script' ? Infinity : duration(movie)
  const cues = parseSrt(await readFile(subtitles, 'utf8'), length)
  const lines = cues.filter(cue => !cue.music)
  if (!lines.length) throw Error('No spoken cues in the SRT')
  if (provider === 'script') {
    const file = `${source}.voice.json`
    await writeFile(file, JSON.stringify({ direction, cues: lines.map(({ id, start, end, text }) =>
      ({ file: `${id}.wav`, startMs: start, endMs: end, durationMs: end - start, text })) }, null, 2))
    console.log(`${lines.length} spoken cues: ${file}`)
    return
  }

  const output = replace ? source : `${source}.${provider}-${(name ?? story.voice).toLowerCase()}`
  if (option === '--sample') {
    const input = await fit(story, lines[0], new Map())
    execFileSync(ff.ffmpegPath, ['-v', 'error', '-y', ...mono,
      '-i', 'pipe:0', `${output}.sample.wav`], { input })
    console.log(`First line: ${output}.sample.wav`)
    return
  }
  if (Math.abs(duration(movie, 'a:0') - length) > 100) throw Error('Source audio is out of sync')
  await mkdir('cache', { recursive: true })
  const work = await mkdtemp(resolve('cache', 'voice-'))
  try {
    await mix(story, work, lines, cues, length, output)
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}
