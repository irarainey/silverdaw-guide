import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'
import { interaction } from './voice.mjs'
import * as clips from './clips.mjs'
import * as loop from './loop.mjs'
import * as overview from './overview.mjs'
import * as preferences from './preferences.mjs'
import * as stems from './stems.mjs'
import * as tour from './tour.mjs'

const directors = { clips, loop, overview, preferences, stems, tour }
const text = value => typeof value === 'string' && value.trim().length > 0
const settings = ['release', 'voice', 'direction', 'pacing', 'plannerModel', 'ttsModel', 'director']
const fields = {
  action: 'string', caption: 'string', focus: 'string', zoom: 'number', panMs: 'integer',
  duration: 'integer', track: 'integer', label: 'string', holdMs: 'integer', maxMs: 'integer',
  speechMs: 'integer', leadMs: 'integer', spoken: 'string', pronunciation: 'string', ttsModel: 'string', splice: 'object',
}

function checkKeys(value, allowed, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(`Expected a mapping for ${label}`)
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) throw Error(`Unknown field ${label}.${key}`)
  }
}

export async function loadQueue(path) {
  const config = parse(await readFile(path, 'utf8'))
  checkKeys(config, ['defaults', 'videos'], 'configuration')
  const { defaults = {}, videos } = config
  const options = [...settings, 'allowRetakes', 'audioAdvanceMs', 'musicVolume', 'speechRate', 'closing', 'ttsBatchChars']
  checkKeys(defaults, options, 'defaults')
  if (!videos || typeof videos !== 'object' || Array.isArray(videos) || !Object.keys(videos).length) {
    throw Error('Expected videos keyed by output name')
  }
  const queue = new Map()
  for (const [slug, entry] of Object.entries(videos)) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(slug)) {
      throw Error(`Invalid video name: ${slug}`)
    }
    checkKeys(entry, [...options, 'source', 'prompt', 'guide', 'title', 'scenes'], slug)
    const story = {
      director: 'tour', voice: 'Despina', allowRetakes: false, ttsModel: 'gemini-3.8-flash-tts', plannerModel: 'gemini-3.6-flash',
      pacing: 'natural', audioAdvanceMs: 0, musicVolume: 1, speechRate: 1,
      direction: 'Clear, neutral British English. Speak at a steady conversational pace through the end of each sentence.',
      ...defaults, ...structuredClone(entry), slug, base: resolve('out', slug, slug), takes: resolve('takes', slug),
    }
    if (typeof story.allowRetakes !== 'boolean') throw Error(`${slug}: allowRetakes must be true or false`)
    if (story.ttsBatchChars !== undefined && (!Number.isSafeInteger(story.ttsBatchChars) ||
        story.ttsBatchChars < 0 || story.ttsBatchChars > 1600)) {
      throw Error(`${slug}: ttsBatchChars must be an integer from 0 to 1600`)
    }
    if (story.closing !== undefined && !text(story.closing)) throw Error(`${slug}: expected closing narration`)
    if (!Number.isFinite(story.speechRate) || story.speechRate < 0.5 || story.speechRate > 2) {
      throw Error(`${slug}: speechRate must be between 0.5 and 2`)
    }
    if (!Number.isFinite(story.musicVolume) || story.musicVolume <= 0 || story.musicVolume > 1) {
      throw Error(`${slug}: musicVolume must be greater than 0 and at most 1`)
    }
    if (!Number.isSafeInteger(story.audioAdvanceMs) || Math.abs(story.audioAdvanceMs) > 250) {
      throw Error(`${slug}: audioAdvanceMs must be an integer between -250 and 250`)
    }
    if (!['natural', 'fixed'].includes(story.pacing)) throw Error(`${slug}: pacing must be natural or fixed`)
    if (![...settings, 'prompt'].every(key => text(story[key])) || !/^\d+\.\d+\.\d+$/.test(story.release) ||
        !/^[a-zA-Z0-9_-]+$/.test(story.voice) || !Object.hasOwn(directors, story.director)) {
      throw Error(`${slug}: check prompt, release, director and voice settings`)
    }
    checkKeys(story.source, ['file', 'project'], `${slug}.source`)
    const [kind, extra] = Object.keys(story.source)
    if (extra || !directors[story.director].director.sources.includes(kind) || !text(story.source[kind]) ||
        (kind === 'project' && !/\.silverdaw$/i.test(story.source.project))) {
      throw Error(`${slug}: specify one source.file or source.project supported by ${story.director}`)
    }
    story.source[kind] = resolve(dirname(path), story.source[kind])
    queue.set(slug, story)
  }
  return queue
}

async function fromPrompt(story, spec) {
  const kind = Object.keys(story.source)[0]
  const actions = spec.sequence ?? spec.actions
  const request = {
    model: story.plannerModel, store: false,
    input: `Plan a short, accurate Silverdaw ${story.release} tutorial using only the actions below.
Source type: ${kind}. ${spec.instructions}
Start with action title for a short logo card. Available actions after title: ${actions.join(', ')}, hold.
Use only these camera focus targets: wide, ${spec.targets.join(', ')}. Default wide; zoom 1 to 1.25.
Use one short natural English instruction per caption. Only listening actions (${spec.listening.join(', ')})
must have a bracketed caption describing the sound and duration in ms, without speech. Omit unused fields.
If any requested task cannot be shown, return an empty scenes array with the reason as title.
User brief: ${story.prompt}`,
    response_format: {
      type: 'text', mime_type: 'application/json', schema: {
        type: 'object', required: ['title', 'scenes'], properties: {
          title: { type: 'string' },
          scenes: { type: 'array', items: {
            type: 'object', required: ['action', 'caption'],
            properties: Object.fromEntries(Object.entries(fields)
              .filter(([key]) => !['maxMs', 'speechMs', 'leadMs', 'spoken', 'pronunciation', 'ttsModel', 'splice'].includes(key))
              .map(([key, type]) => [key, { type }])),
          } },
        },
      },
    },
  }
  const fingerprint = createHash('sha256').update(JSON.stringify(request)).digest('hex')
  const file = join(story.takes, `plan-${fingerprint}.json`)
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const result = await interaction(request, `planning ${story.slug}`)
  if (!result?.text) throw Error('No storyboard returned by Gemini')
  const plan = JSON.parse(result.text)
  validate(story, spec, plan)
  await writeFile(file, JSON.stringify(plan, null, 2))
  return plan
}

function validate(story, spec, { title, scenes }) {
  if (!text(title) || !Array.isArray(scenes) || scenes.length < 2 || scenes[0]?.action !== 'title') {
    throw Error(`Expected a title and supported actions. ${title ?? ''}`)
  }
  const sequence = []
  for (const [i, scene] of scenes.entries()) {
    checkKeys(scene, Object.keys(fields), `scene ${i + 1}`)
    const { action, caption, focus = 'wide', zoom = 1 } = scene
    for (const [key, value] of Object.entries(scene)) {
      if (key === 'splice') {
        const keys = ['fromCue', 'startMs', 'endMs', 'replaceStartMs', 'replaceEndMs']
        checkKeys(value, [...keys, 'voice'], `scene ${i + 1}.splice`)
        const { fromCue, startMs, endMs, replaceStartMs, replaceEndMs } = value
        if (!text(value.voice) || spec.listening.includes(action) || !keys.every(k => Number.isSafeInteger(value[k]) && value[k] >= 0) ||
            !fromCue || fromCue > i || scenes[fromCue - 1].duration || endMs - startMs < 6 || replaceEndMs <= replaceStartMs) {
          throw Error(`Invalid speech splice in scene ${i + 1}`)
        }
        continue
      }
      if (fields[key] === 'string' ? !text(value) : !Number.isFinite(value) ||
          (fields[key] === 'integer' && (!Number.isSafeInteger(value) || value < 0))) {
        throw Error(`Invalid ${key} in scene ${i + 1}`)
      }
    }
    if (i && action !== 'hold') sequence.push(action)
    const listening = spec.listening.includes(action)
    if (!text(caption) || (i && ![...(spec.sequence ?? spec.actions), 'hold'].includes(action)) ||
        !['wide', ...spec.targets].includes(focus) || zoom < 1 || zoom > 3 ||
        (spec.trackActions?.includes(action) && !scene.track) ||
        (scene.leadMs && listening) ||
        (scene.speechMs !== undefined && scene.speechMs < 500) ||
        (scene.maxMs !== undefined && (scene.maxMs < 1000 || listening)) ||
        listening !== /^\[[\s\S]*\]$/.test(caption) ||
        (listening ? !scene.duration || scene.spoken || scene.pronunciation || scene.ttsModel || scene.speechMs : scene.duration !== undefined)) {
      throw Error(`Invalid action, camera or narration in scene ${i + 1}: ${action}`)
    }
  }
  if (spec.sequence && sequence.join() !== spec.sequence.join()) throw Error(`Expected ${spec.sequence.join(' → ')}`)
  const importOnCamera = story.source.file && !spec.preload
  if (importOnCamera ? sequence[0] !== 'import' || sequence.lastIndexOf('import') !== 0 : sequence.includes('import')) {
    throw Error('Import once at the start for a file, never for a project or preloaded source')
  }
}

export async function plan(story) {
  const { director: spec, prepare } = directors[story.director]
  await mkdir(story.takes, { recursive: true })
  const { title, scenes } = story.scenes === undefined ? await fromPrompt(story, spec) : story
  validate(story, spec, { title, scenes })
  story.title = title
  story.scenes = scenes
  if (story.closing) story.outro = { action: 'outro', caption: story.closing, leadMs: 500 }
  story.captureAudio = scenes.some(scene => spec.listening.includes(scene.action))
  const path = join(story.takes, 'storyboard.json')
  await writeFile(path, JSON.stringify({ title, scenes, closing: story.closing }, null, 2))
  console.log(`${scenes.length} scenes: ${path}`)
  return prepare
}
