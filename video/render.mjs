import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import ff from 'ffmpeg-ffprobe-static'
import { placeSpeech, subtitles } from './timing.mjs'
import { musicLevel } from './sound.mjs'

const seconds = ms => (ms / 1000).toFixed(3)
const frame = ms => Math.round(ms * 30 / 1000)
const fonts = join(process.env.WINDIR, 'Fonts')

export function thumbnails({ base, closing }) {
  // The first and last frames are black. Sample inside the fully visible cards.
  function extract(name, seek, offset) {
    const path = `${base}.${name}.png`
    execFileSync(ff.ffmpegPath, ['-v', 'error', '-y', seek, offset, '-i', `${base}.mp4`,
      '-frames:v', '1', '-update', '1', path])
    console.log(`Thumbnail: ${path}`)
  }
  extract('opening', '-ss', '0.5')
  if (closing) extract('closing', '-sseof', '-1')
}

function cameraPath(scenes, { crop, targets }) {
  const path = [[], [], []]
  let previous
  for (const { focus = 'wide', zoom = 1, panMs = 650, offset, slot } of scenes) {
    const target = focus === 'wide' ? [crop.x + crop.width / 2, crop.y + crop.height / 2] : targets[focus]
    if (!target || !Number.isFinite(zoom) || zoom < 1 || zoom > 3 ||
        !Number.isFinite(panMs) || panMs < 0 || panMs > slot) throw Error(`Invalid camera move to ${focus}`)
    // Interpolate the view centre, keeping even the ends of pans inside the safe crop.
    const edge = 0.5 / zoom
    const clamp = n => Math.min(1 - edge, Math.max(edge, n))
    const point = [zoom, clamp((target[0] - crop.x) / crop.width), clamp((target[1] - crop.y) / crop.height)]
    const ease = panMs ? `(1-cos(PI*clip((on-${offset * 0.03})/${panMs * 0.03},0,1)))/2` : `gte(on,${offset * 0.03})`
    point.forEach((value, i) => {
      if (!previous) path[i].push(value)
      else if (value !== previous[i]) path[i].push(`(${value - previous[i]})*${ease}`)
    })
    previous = point
  }
  const [z, x, y] = path.map(parts => parts.join('+'))
  return `zoompan=z='${z}':x='iw*(${x}-0.5/zoom)':y='ih*(${y}-0.5/zoom)':d=1:fps=30:s=1920x1080`
}

function timeline(story, take) {
  const [title, ...scenes] = story.scenes
  if (take.version !== story.release || take.director !== story.director || take.marks.length !== scenes.length ||
      (take.captureAudio ?? true) !== (story.captureAudio ?? true)) {
    throw Error('Storyboard does not match the take. Run npm run make again.')
  }
  const first = take.marks[0].at
  const cuts = []
  let removed = 0
  title.start = 0
  title.slot = title.duration
  for (const [i, scene] of scenes.entries()) {
    const mark = take.marks[i]
    scene.offset = mark.at - first - removed
    scene.start = title.duration + scene.offset
    scene.slot = (take.marks[i + 1]?.at ?? take.end) - mark.at
    // Cut idle analysis or separation time, retaining the start and the result.
    if (scene.maxMs && scene.slot > scene.maxMs) {
      const end = mark.at - first + scene.slot - 750
      const start = end - (scene.slot - scene.maxMs)
      cuts.push({ start, end })
      removed += scene.slot - scene.maxMs
      scene.slot = scene.maxMs
    }
    const flexible = story.pacing === 'natural' && scene.pcm
    if (mark.action !== scene.action || (!flexible && (scene.speech ?? scene.duration) + (scene.leadMs ?? 0) > scene.slot - (scene.pcm ? 200 : 0))) {
      throw Error(`Scene "${scene.action}" no longer fits this recording. Run npm run make again.`)
    }
  }
  return { title, scenes, first, duration: title.duration + take.end - first - removed, cuts }
}

export async function render(story, take, work) {
  const { base, slug, outro } = story
  const { title, scenes, first, duration: demoEnd, cuts } = timeline(story, take)
  const duration = demoEnd + (outro?.duration ?? 0)
  if (outro) outro.start = demoEnd
  const edit = outro ? [...story.scenes, outro] : story.scenes
  // Round cumulative time, not individual shot lengths, to avoid drift after cuts.
  let removed = 0
  const skip = cuts.map(({ start, end }) => {
    const from = frame(start - removed) + frame(removed)
    const before = frame(removed)
    removed += end - start
    return `between(n,${from},${from + frame(removed) - before - 1})`
  })
  const cutVideo = cuts.length ? [`select='not(${skip.join('+')})'`, 'setpts=N/(30*TB)'] : []
  const audioCuts = cuts.map(({ start, end }) => `gte(t,${seconds(start)})*lt(t,${seconds(end)})`)
  const cutAudio = cuts.length ? `asetnsamples=n=480,aselect='not(${audioCuts.join('+')})',asetpts=N/SR/TB,` : ''
  const videoStart = frame(first + (take.videoOffsetMs ?? 0))
  const videoEnd = videoStart + frame(demoEnd - title.duration) + frame(removed)
  const { crop: c, viewport: v } = take
  const movie = join(work, `${slug}.mp4`)
  const engine = ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', join(take.dir, 'engine.pcm')]
  const advance = story.audioAdvanceMs ?? 0
  const music = `atrim=start=${seconds(first + advance)}:end=${seconds(take.end + advance)},asetpts=PTS-STARTPTS,${cutAudio}` +
    `adelay=${title.duration}:all=1,afade=t=out:st=${seconds(demoEnd - 400)}:d=0.35`
  const gain = take.captureAudio === false ? 'anull' : musicLevel(engine, music)
  const inputs = ['-i', join(take.dir, 'window.webm'), ...engine,
    '-i', resolve('..', 'docs', 'public', 'images', 'logo-large.png')]
  const graph = []
  const audio = []
  const cues = edit.map((scene, i) => {
    const start = scene.start + (scene.leadMs ?? 0) + (i === 0 ? 350 : scene.pcm ? 150 : 0)
    const end = scene.pcm ? start + scene.speech : scene.start + scene.slot
    return { id: i + 1, caption: scene.caption, start, end, music: !scene.pcm, speech: scene.speech }
  })
  if (story.pacing === 'natural') placeSpeech(cues, duration)
  const labels = []
  // Keep prompt text out of filter syntax, including Windows drive letters.
  let textFiles = 0
  async function text(value, size, y, extra = '', font = 'segoeuib.ttf', color = 'white') {
    const file = `text-${textFiles++}.txt`
    await writeFile(join(work, file), value)
    return `drawtext=fontfile=${font}:textfile=${file}:expansion=none:fontsize=${size}:fontcolor=${color}:x=(w-tw)/2:y=${y}${extra}`
  }
  for (const font of ['segoeui.ttf', 'segoeuib.ttf']) await copyFile(join(fonts, font), join(work, font))
  for (const [i, scene] of edit.entries()) {
    const { start } = cues[i]
    if (scene.pcm) {
      inputs.push('-f', 's16le', '-ar', '48000', '-ac', '1', '-i', scene.pcm)
      graph.push(`[${audio.length + 3}:a]adelay=${start}:all=1[voice${i}]`)
      audio.push(`[voice${i}]`)
    }
    if (scene.label) {
      labels.push(await text(scene.label, 44, 756,
        `:box=1:boxcolor=0x122231@0.96:boxborderw=18:enable='between(t,${seconds(scene.offset)},${seconds(scene.offset + scene.slot - 80)})'`))
    }
  }
  const url = await text('www.silverdaw.com', 44, 851, '', 'segoeui.ttf', '0x7de2d6')
  graph.push('[2:v]scale=230:230:flags=lanczos,setsar=1' + (outro ? ',split=2[openLogo][closeLogo]' : '[openLogo]'))
  async function card(name, ms, lines) {
    const background = `color=c=black:s=1920x1080:r=30,trim=end_frame=${frame(ms)}[${name}Bg]`
    graph.push(background, `[${name}Bg][${name}Logo]overlay=(W-w)/2:165,${lines.join(',')},${url},` +
      `fade=t=in:d=0.25,fade=t=out:st=${seconds(ms - 300)}:d=0.28,setsar=1[${name}]`)
  }
  await card('open', title.duration, [
    await text('Silverdaw', 52, 427, '', 'segoeui.ttf', '0xcad3e1'),
    await text(story.title, 90, 570),
  ])
  if (outro) {
    await card('close', outro.duration, [
      await text('Learn more about Silverdaw', 78, 482),
      await text('Check out our online guide and YouTube channel', 50, 628, '', 'segoeui.ttf', '0xcad3e1'),
    ])
  }
  graph.push(
    ['[0:v]fps=30', `trim=start_frame=${videoStart}:end_frame=${videoEnd}`, 'setpts=PTS-STARTPTS', ...cutVideo,
      `crop=iw*${c.width / v.width}:ih*${c.height / v.height}:iw*${c.x / v.width}:ih*${c.y / v.height}`,
      'scale=2880:1620:flags=lanczos', cameraPath(scenes, take), 'setsar=1', ...labels,
      `fade=t=in:d=0.18,fade=t=out:st=${seconds(demoEnd - title.duration - 400)}:d=0.35[demo]`].join(','),
    `[open][demo]${outro ? '[close]' : ''}concat=n=${outro ? 3 : 2}:v=1:a=0,format=yuv420p[video]`,
    `[1:a]${music},${gain},volume=${story.musicVolume}[music]`,
    `${audio.join('')}amix=inputs=${audio.length}:normalize=0,pan=stereo|c0=c0|c1=c0[voice]`,
    `[voice][music]amix=inputs=2:normalize=0,apad=whole_dur=${seconds(duration)},atrim=duration=${seconds(duration)}[sound]`,
  )
  console.log(`Editing ${seconds(duration)} seconds of video`)
  execFileSync(ff.ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-y', ...inputs,
    '-filter_complex', graph.join(';'), '-map', '[video]', '-map', '[sound]',
    '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k',
    '-t', seconds(duration), '-movflags', '+faststart', movie], { cwd: work, stdio: 'inherit' })
  const result = JSON.parse(execFileSync(ff.ffprobePath, ['-v', 'error', '-show_streams', '-of', 'json', movie]))
  for (const type of ['video', 'audio']) {
    const stream = result.streams.find(s => s.codec_type === type)
    if (!stream || !(Math.abs(Number(stream.duration) - duration / 1000) < 0.3)) {
      throw Error(`Incomplete ${type} stream; check the captured take`)
    }
  }
  await mkdir(join('out', slug), { recursive: true })
  await copyFile(movie, `${base}.mp4`)
  await writeFile(`${base}.en.srt`, subtitles(cues))
  thumbnails(story)
  console.log(`Ready for review: ${base}.mp4 and ${slug}.en.srt`)
}
