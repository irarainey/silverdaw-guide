import { readFile, readdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { prepareSong } from './overview.mjs'
import { stemCallouts, stems as parts } from './stem-callouts.mjs'

const projectName = 'Song Stems'

export const director = {
  sources: ['file'],
  sequence: ['import', 'rename-track', 'preferences', 'cpu', 'directml', 'windows-ml', 'pace', 'models',
    'alternate', 'cleanup', 'strength', 'save-settings', 'menu', 'transform', 'choose-stems',
    'vocals-only', 'reverb', 'parts', 'fast', 'best', 'balanced', 'start', 'progress',
    'library-stems', 'vocals', 'drums', 'bass', 'other', 'names',
    'badge', 'information', 'source-link', 'range', 'mix', 'solo', 'vocal',
    'save', 'export-tracks', 'select-tracks', 'export', 'new-project', 'from-project', 'pick', 'reuse'],
  listening: ['mix', 'vocal'],
  targets: ['import', 'master', 'source', 'clip', 'dialog', 'methods', 'pace', 'models', 'alternate', 'cleanup',
    'menu', 'results', 'badge', 'sourceLink', 'tracks', 'range'],
  instructions: `Show offline four-part separation. Download models before going offline.
    Import a whole song via the empty track's music note, rename the track Master.
    Show Stems preferences, select Intel OpenVINO, Full pace.
    Explain both default models, the experimental alternate and cleanup. Leave cleanup off.
    Transform > Separate Stems, demonstrate vocal reverb removal then disable it. Choose all four,
    Balanced. Show progress. Explain each highlighted Library item: Vocals (singing), Drums (beat),
    Bass (low notes), Other (rest of the mix). Explain stem names, the Library badge,
    Show Information and Separated from. Compare bars 11-13
    of the mix and solo vocal (duration 4000 each, playback follows tempo). Save Song Stems.
    Export just the four new tracks as WAV, import the saved vocal into a new project.`,
}

async function checkProject(project) {
  const { project: doc } = JSON.parse(await readFile(join(project, `${projectName}.silverdaw`), 'utf8'))
  const tracks = doc.$children.filter(t => t.$type === 'TRACK')
  const items = doc.$children.find(t => t.$type === 'LIBRARY').$children
  const source = items.find(i => i.kind === 'source')
  const clip = track => track.$children.find(c => c.$type === 'CLIP')
  const original = clip(tracks[0])
  const beatMs = 60000 / doc.bpm
  const anchor = original.offsetMs + source.beatAnchorSec * 1000
  if (tracks[0].name !== 'Master' || !(Math.abs(anchor - Math.round(anchor / beatMs) * beatMs) < 1)) {
    throw Error('Check Master name and source beat alignment')
  }
  const files = (await readdir(join(project, 'export'), { recursive: true })).filter(f => f.endsWith('.wav'))
  if (tracks.length !== 5 || items.length !== 5 || files.length !== 4 ||
      original.libraryItemId !== source.id || Math.abs(original.durationMs - source.durationMs) > 2) {
    throw Error('Expected one whole song, four aligned stems and four WAV exports')
  }
  for (const part of parts) {
    const item = items.find(i => i.kind === 'stem' && i.displayName.startsWith(`${part} `))
    const track = tracks.find(t => t.name === item?.displayName)
    const copy = track && clip(track)
    if (!copy || item.sourceItemId !== source.id || item.sourceClipId !== original.id ||
        copy.libraryItemId !== item.id || Math.abs(copy.offsetMs - original.offsetMs) > 1 ||
        Math.abs(item.durationMs - source.durationMs) > 2 ||
        Math.abs(copy.durationMs - clip(tracks[1]).durationMs) > 1 ||
        !files.some(file => basename(file) === `${track.name}.wav`)) {
      throw Error(`Check ${part} origin, placement and export`)
    }
    console.log(`Verified ${track.name}.wav`)
  }
}

export async function prepare(app, page, dir, story) {
  const {
    project, viewport, targets, button, dialog, library, tile, track, grid, bpm, origin, row, ruler,
    centre, move, point, click, tap, drag, atBar, openDialog, rename, save, zoom,
  } = await prepareSong(app, page, dir, story, projectName)
  await button('Add Track').click()
  const importer = page.getByTitle('Import audio file...', { exact: true })
  targets.import = await centre(importer)
  targets.master = [origin / 2, row(0)]
  const option = name => dialog.getByRole('checkbox', { name, exact: true })
  const radio = name => dialog.getByRole('radio', { name, exact: true })
  const action = name => dialog.getByRole('button', { name, exact: true })
  const section = name => dialog.getByRole('heading', { name, exact: true }).locator('..')
  const pace = dialog.getByRole('slider', { name: 'GPU pace' })
  const transform = page.getByText('Transform', { exact: true })
  const separate = page.getByText('Separate Stems', { exact: true })
  const progress = page.getByRole('alertdialog', { name: 'Separating Stems' })
  const vocal = tile.and(page.locator('[data-library-item-name^="Vocals "]'))
  const callouts = stemCallouts(page, tile, move)
  const picker = dialog.getByRole('button', { name: /^Tracks:/ })
  const stemTrack = part => page.locator('.pointer-events-auto.absolute').filter({
    has: page.getByTitle(new RegExp(`^${part} .*click to rename$`)),
  })
  async function set(input, checked = true) {
    await point(input)
    await input.setChecked(checked)
    if (await input.isChecked() !== checked) throw Error('Selection did not take effect')
  }
  async function show(target, loc) {
    await loc.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'smooth' }))
    await wait(850)
    targets[target] = await centre(loc)
    await move(targets[target])
  }
  const bar = n => origin + (n - 1) * barWidth
  let barWidth, sourceName
  async function listen() {
    await button('Play Selection').waitFor()
    await wait(750)
    await page.keyboard.press('Space')
    await button('Pause').waitFor()
    await button('Play Selection').waitFor()
    await atBar(13)
    await wait(350)
  }
  return {
    crop: { x: 0, y: 0, ...viewport }, targets,
    actions: {
      async import({ speech }) {
        await wait(Math.max(400, speech * 0.4 - 850))
        await click(importer, 850)
        await page.getByTitle('Track already has a clip').waitFor()
        await button('Play').waitFor()
        await tile.getByTitle('Detected key').waitFor({ timeout: 120000 })
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        sourceName = await tile.getAttribute('data-library-item-name')
        targets.source = await centre(tile)
        barWidth = 12000 / Number(await bpm.inputValue())
        if (!(bar(13) < viewport.width - 20)) throw Error('Preview range is outside the visible timeline')
      },
      async 'rename-track'() {
        await click(track(0).getByTitle(/click to rename$/), 1150)
        await rename('Track name', 'Master')
        await track(0).getByText('Master', { exact: true }).waitFor()
      },
      async preferences() {
        await openDialog('Edit', /^Preferences/)
        await click(dialog.getByRole('tab', { name: 'Stems', exact: true }))
        await radio('Intel OpenVINO').waitFor({ timeout: 60000 })
        targets.methods = await centre(dialog.getByRole('group', { name: 'Stem separation method' }))
      },
      async cpu() {
        if (!await radio('CPU').isChecked()) throw Error('Expected CPU in the new recording profile')
        await point(radio('CPU'))
      },
      directml: () => set(radio('DirectML')),
      'windows-ml': () => set(radio('Intel OpenVINO')),
      async pace() {
        targets.pace = await centre(pace)
        await point(pace)
        for (const [key, level] of [['ArrowLeft', 'Moderate'], ['Home', 'Gentle'], ['End', 'Full']]) {
          await pace.press(key)
          await dialog.getByText(level, { exact: true }).waitFor()
          await wait(1400)
        }
      },
      async models() {
        await show('models', section('Separation models'))
        for (const name of ['Vocal model', 'Rhythm model']) {
          const model = dialog.getByRole('group', { name, exact: true })
          await model.getByText(/^(Installed|Located)$/).waitFor()
          await point(model)
          await wait(1100)
        }
      },
      async alternate() {
        const alternate = dialog.getByRole('checkbox', { name: /^Always use the single alternate/ })
        await show('alternate', alternate.locator('..'))
        if (await alternate.isChecked()) throw Error('Use the default vocal and rhythm models')
      },
      async cleanup() {
        await show('cleanup', section('Cleanup after separation'))
        await set(option('Vocals'))
        targets.cleanup = await centre(section('Cleanup after separation'))
      },
      async strength() {
        for (const name of ['Light', 'Medium', 'Strong']) {
          await set(radio(name))
          await wait(650)
        }
        await set(option('Vocals'), false)
      },
      async 'save-settings'() {
        for (const part of parts) {
          if (await option(part).isChecked()) throw Error(`Unexpected cleanup for ${part}`)
        }
        await click(action('Save'))
        await dialog.waitFor({ state: 'hidden' })
      },
      async menu() {
        await tap(...targets.clip, 'right')
        await transform.waitFor()
      },
      async transform() {
        await point(transform)
        await separate.waitFor()
        targets.menu = await centre(transform)
      },
      async 'choose-stems'({ duration }) {
        await separate.hover()
        await wait(Math.max(950, duration - 800))
        await separate.click()
        await dialog.getByText(/Intel OpenVINO/).waitFor()
      },
      async 'vocals-only'() {
        await set(option('Vocals'))
        for (const part of parts.slice(1)) {
          if (await option(part).isChecked()) await set(option(part), false)
        }
      },
      async reverb() {
        const remove = option('Remove Reverb & Echo')
        await set(remove)
        await set(radio('Medium'))
        await wait(2200)
        await set(remove, false)
      },
      async parts() {
        for (const part of parts.slice(1)) await set(option(part))
      },
      fast: () => set(radio('Fast')),
      best: () => set(radio('Best')),
      balanced: () => set(radio('Balanced')),
      async start({ speech }) {
        for (const part of parts) {
          if (!await option(part).isChecked()) throw Error(`Missing ${part}`)
        }
        if (!await radio('Balanced').isChecked() || await option('Remove Reverb & Echo').isChecked()) {
          throw Error('Expected Balanced without vocal reverb removal')
        }
        await wait(Math.max(0, speech - 1150))
        await click(action('Start'))
        await progress.getByRole('progressbar').waitFor({ timeout: 60000 })
      },
      async progress() {
        await progress.getByText(/Intel OpenVINO/).waitFor()
        await progress.getByText(/^[1-9]\d*\/\d+ shared chunks/).first().waitFor({ timeout: 180000 })
        await progress.waitFor({ state: 'hidden', timeout: 900000 })
        await tile.nth(4).waitFor()
        for (const part of parts) await stemTrack(part).waitFor()
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
      },
      async 'library-stems'() {
        for (const part of parts) {
          const item = tile.and(page.locator(`[data-library-item-name^="${part} "]`))
          const name = await item.getAttribute('data-library-item-name')
          if (!name.endsWith(sourceName)) throw Error(`Check stem name: ${name}`)
          const badge = item.getByTitle('This is a separated stem')
          const [x, y] = await centre(badge)
          if (x >= viewport.width || y >= viewport.height) throw Error(`${part} badge out of shot`)
        }
        targets.results = await callouts.show()
      },
      ...callouts.actions,
      async names() {
        await callouts.remove()
        await point(vocal, 950)
      },
      async badge() {
        const [x, y] = await centre(vocal.getByTitle('This is a separated stem'))
        targets.badge = [x, y]
        await move([x - 25, y], 1100)
      },
      async information({ speech }) {
        await tap(...await centre(vocal), 'right')
        const info = page.getByRole('menuitem', { name: 'Show Information', exact: true })
        await wait(250)
        await point(info)
        await wait(Math.max(1000, speech - 2150))
        await info.click()
        await dialog.getByText('Separated from', { exact: true }).waitFor()
      },
      async 'source-link'() {
        const link = dialog.getByText('Separated from', { exact: true }).locator('+ dd')
        if ((await link.innerText()).trim() !== sourceName) throw Error('Unexpected parent recording')
        targets.sourceLink = await centre(link)
        await point(link)
      },
      async range() {
        await click(action('Close'))
        await zoom()
        await point(grid)
        await grid.selectOption({ label: 'Bar' })
        await drag([bar(11), ruler], [bar(13), ruler])
        await atBar(11)
        targets.range = [bar(12), row(1)]
        for (const part of parts) {
          const header = stemTrack(part)
          if (await header.getByTitle('Mute', { exact: true }).isVisible()) {
            await click(header.getByTitle('Mute', { exact: true }), 300)
          }
        }
        await track(0).getByTitle('Mute', { exact: true }).waitFor()
      },
      mix: listen,
      async solo() {
        const header = stemTrack('Vocals')
        await click(header.getByTitle('Unmute', { exact: true }))
        await click(header.getByTitle('Solo', { exact: true }))
        await header.getByTitle('Unsolo', { exact: true }).waitFor()
      },
      vocal: listen,
      async save() {
        await click(stemTrack('Vocals').getByTitle('Unsolo', { exact: true }))
        await click(track(0).getByTitle('Mute', { exact: true }))
        for (const part of parts.slice(1)) await click(stemTrack(part).getByTitle('Unmute', { exact: true }), 350)
        await page.keyboard.press('Escape')
        await save()
      },
      async 'export-tracks'() {
        await openDialog('File', /^Export Tracks/)
        await click(picker)
        await dialog.getByLabel('Select all tracks').waitFor()
      },
      async 'select-tracks'() {
        const all = dialog.getByLabel('Select all tracks')
        if (!await all.isChecked()) throw Error('Expected all five tracks selected')
        await set(option('Master'), false)
        for (const part of parts) {
          if (!await dialog.getByRole('checkbox', { name: new RegExp(`^${part} `) }).isChecked()) {
            throw Error(`${part} not selected for export`)
          }
        }
      },
      async export({ speech }) {
        await click(picker)
        await wait(Math.max(1200, speech - 1600))
        await click(action('Export'))
        await dialog.waitFor({ state: 'hidden' })
        await page.waitForFunction(() => !document.querySelector('[role="progressbar"]'), null, { timeout: 180000 })
        await wait(1200)
        await checkProject(project)
      },
      async 'new-project'() {
        await page.keyboard.press('Control+n')
        await track(0).waitFor({ state: 'hidden' })
        if (!await library.isVisible()) await page.keyboard.press('Control+j')
        await click(library)
        await tile.first().waitFor({ state: 'hidden' })
      },
      async 'from-project'() {
        await click(button('File'))
        const item = page.getByRole('button', { name: /^Import from Project/ })
        const [x] = await centre(button('File'))
        const [, y] = await centre(item)
        await move([x, y])
        await click(item)
        await dialog.waitFor()
      },
      async pick() {
        await click(action(projectName))
        await set(dialog.getByRole('checkbox', { name: /Vocals/ }))
        await action('Import (1)').waitFor()
      },
      async reuse() {
        await click(action('Import (1)'))
        await dialog.waitFor({ state: 'hidden' })
        await vocal.getByTitle('This is a separated stem').waitFor()
        if (await tile.count() !== 1 || await track(0).count()) throw Error('Expected only the imported stem')
        await point(vocal)
      },
    },
  }
}
