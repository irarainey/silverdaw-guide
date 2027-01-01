import { mkdtemp, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadQueue, plan } from './production.mjs'
import { audition, narrateScenes } from './voice.mjs'
import { render, thumbnails } from './render.mjs'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))

async function produce(story, mode, options) {
  if (mode === '--thumbnails') return thumbnails(story)
  if (mode === '--voice' || mode === '--narrate') return audition(story, options, mode === '--narrate')
  const input = story.source.file ?? story.source.project
  if (mode === '--make' && !(await stat(input)).isFile()) throw Error(`Expected a file: ${input}`)
  const prepare = await plan(story)
  if (mode === '--plan') return
  const latest = join(story.takes, 'latest.json')
  let take
  const capture = JSON.stringify([story.source, story.scenes.map(({ action, track, duration }) => [action, track, duration])])
  if (mode === '--render') {
    take = JSON.parse(await readFile(latest, 'utf8'))
    if (take.capture && take.capture !== capture) throw Error('Source or gestures changed. Run make again.')
  }
  const work = await mkdtemp(join(story.takes, 'edit-'))
  console.log(story.files ? `Using local voice files: ${story.files}` : `Generating Gemini narration: ${story.voice}`)
  await narrateScenes(story, work)
  if (!take) {
    const { record } = await import('./capture.mjs')
    const dir = await mkdtemp(join(story.takes, 'raw-'))
    take = { dir, capture, ...await record(story, prepare, dir) }
    await writeFile(latest, JSON.stringify(take, null, 2))
  }
  await render(story, take, work)
}

async function main(args) {
  const mode = args[0]?.startsWith('--') && args[0] !== '--config' ? args.shift() : '--make'
  if (!['--make', '--render', '--plan', '--narrate', '--voice', '--thumbnails'].includes(mode)) throw Error(`Unknown mode ${mode}`)
  const index = args.indexOf('--config')
  const path = index < 0 ? 'videos.yaml' : args.splice(index, 2)[1]
  if (!path) throw Error('Expected a YAML path after --config')
  const filesIndex = args.indexOf('--files')
  const files = filesIndex < 0 ? null : args.splice(filesIndex, 2)[1]
  if (filesIndex >= 0 && (!files || !/^[a-zA-Z0-9_-]+$/.test(files) || !['--make', '--render', '--narrate'].includes(mode))) {
    throw Error('Use --files <folder-name> with make, render or narrate')
  }
  const queue = await loadQueue(path)
  const options = mode === '--voice' ? args.splice(1) : []
  if (mode === '--voice' && !args.length) throw Error('Specify a video name for voice auditions')
  const selected = args.length ? [...new Set(args)] : [...queue.keys()]
  for (const slug of selected) {
    if (!queue.has(slug)) throw Error(`Unknown video ${slug}. Choose: ${[...queue.keys()].join(', ')}`)
  }
  // The real desktop and audio engine can only serve one take at a time.
  for (const slug of selected) {
    console.log(`\n${slug}`)
    try {
      await produce({ ...queue.get(slug), files }, mode, options)
    } catch (error) {
      console.error(`${slug}: ${error.message}`)
      process.exitCode = 1
    }
  }
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
