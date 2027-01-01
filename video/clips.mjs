import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { prepareSong } from './overview.mjs'

const firstBar = 2
const middleBar = firstBar + 1
const endBar = firstBar + 2

export const director = {
  sources: ['file'],
  sequence: ['import', 'master', 'preview', 'close-preview', 'grid', 'range', 'listen', 'split-start', 'split-end', 'copy',
    'add-track', 'paste', 'rename', 'colour', 'trim-edge', 'undo', 'shift-select', 'multi-select',
    'count', 'group-lock', 'unlock', 'split-master', 'editor', 'transport', 'loop', 'metronome',
    'source', 'clip', 'zoom', 'select', 'gate', 'trim', 'volume', 'slice', 'generate', 'timeline',
    'samples', 'warp', 'follow', 'pin', 'stretch', 'pitch', 'presets', 'rhythmic', 'tonal', 'complex',
    'beat-grid', 'double', 'align', 'nudge', 'effects', 'backspin', 'show-brake', 'cancel',
    'reverse', 'restore', 'link', 'library', 'duplicate', 'shared', 'close-shared',
    'brake', 'badges', 'unlink', 'remove-brake', 'solo', 'compare', 'save'],
  listening: ['listen', 'compare'],
  targets: ['import', 'master', 'source', 'grid', 'phrase', 'copy', 'colour', 'count', 'group',
    'transport', 'tools', 'zoom', 'selection', 'slice', 'warp', 'pitch', 'mode', 'beatGrid',
    'footer', 'reverse', 'restore', 'link', 'saved', 'pair', 'brake', 'unlink', 'remove-brake'],
  instructions: `Use the full sequence. Import on the first track and name it Master. Preview the Library
    source without saving a selection. Select and play
    bars ${firstBar} to ${endBar} (listen, duration 4000), split at both ends and paste on a new track at bar one.
    Rename the copy Funky Loop, colour it orange, trim and undo. Show Shift and Ctrl selection,
    lock the two selected clips across tracks and unlock. Split only Master at bar ${middleBar}.
    Tour the independent copy's Clip Editor
    then Cancel. Right-click and use Effects to toggle Reverse on, then off. Save Clip to Library
    and duplicate. Show the shared editor, cancel and use Effects to apply Brake to both linked copies.
    Unlink the first and use Effects to turn off
    only its Brake. Solo the lower track, compare bars 1 to 5 (duration 9000).
    Playback follows the detected tempo. Save the project.`,
}

async function checkArrangement(project) {
  const { project: doc } = JSON.parse(await readFile(join(project, 'Clip Study.silverdaw'), 'utf8'))
  const tracks = doc.$children.filter(node => node.$type === 'TRACK')
  const items = doc.$children.find(node => node.$type === 'LIBRARY').$children
  const source = items.find(item => item.kind === 'source')
  const saved = items.find(item => item.kind === 'clip')
  const [original, repeats] = tracks.map(track =>
    track.$children.filter(node => node.$type === 'CLIP').sort((a, b) => a.offsetMs - b.offsetMs))
  const bar = 240000 / doc.bpm
  const near = (a, b) => Math.abs(a - b) < 1
  const anchor = original[0].offsetMs + source.beatAnchorSec * 1000
  if (tracks.length !== 2 || tracks[0].name !== 'Master' || items.length !== 2 || !saved ||
      !near(anchor, Math.round(anchor * 4 / bar) * bar / 4) || original.length !== 4 ||
      original.slice(1).some((c, i) => !near(c.offsetMs, (firstBar - 1 + i) * bar)) ||
      original.some(c => c.locked || c.brake || c.libraryItemId !== source.id)) {
    throw Error(`Check Master alignment, source and splits at bars ${firstBar}, ${middleBar} and ${endBar}`)
  }
  if (repeats.length !== 2 || repeats[0].libraryItemId !== source.id || repeats[1].libraryItemId !== saved.id ||
      Math.abs(repeats[0].offsetMs + repeats[0].durationMs - repeats[1].offsetMs) > 1000 / source.sampleRate ||
      repeats[0].brake || !repeats[1].brake || repeats.some((c, i) => c.locked || c.reversed || c.colorIndex !== 2 ||
        c.clipName !== 'Funky Loop' || !near(c.offsetMs, 2 * i * bar) || !near(c.durationMs, 2 * bar) ||
        !near(c.inMs, (firstBar - 1) * bar - original[0].offsetMs))) {
    throw Error('Expected two matching repeats with only the second linked and braked')
  }
  console.log('Verified the source, splits, independent first repeat and linked Brake ending')
}

export async function prepare(app, page, dir, story) {
  const {
    project, viewport, targets, button, title, dialog, tile, track, bpm, grid, ruler, row, origin,
    centre, move, point, click, tap, drag, rename, here, atBar, save,
  } = await prepareSong(app, page, dir, story, 'Clip Study')
  await click(button('Add Track'))
  const importer = title('Import audio file...')
  targets.import = await centre(importer)
  targets.master = [origin / 2, row(0)]
  const press = key => page.keyboard.press(key)
  const tool = name => dialog.getByRole('button', { name, exact: true })
  const panel = name => dialog.getByRole('region', { name, exact: true })
  const wave = dialog.locator('canvas').first()
  const menu = name => page.getByRole('menuitem', { name })
  const count = n => page.getByRole('contentinfo').getByRole('status').filter({ hasText: `${n} clips selected` })
  const control = name => track(1).getByTitle(name, { exact: true })
  const bar = n => origin + (n - 1) * barWidth
  const copy = () => tap(...targets.copy)
  let barWidth, waveform
  async function selectRange(from, to) {
    await drag([bar(from) + 26, ruler], [bar(to), ruler])
    await button('Play Selection').waitFor()
    await atBar(from)
  }
  async function play(to) {
    await wait(650)
    await press('Space')
    await button('Pause').waitFor()
    await button('Play Selection').waitFor()
    await atBar(to)
    await wait(450)
  }
  async function split(n, speech) {
    await tap(...targets.phrase)
    await wait(Math.max(450, speech * 0.4 - 600))
    await tap(bar(n), ruler)
    await atBar(n)
    await wait(Math.max(800, speech * 0.45 - 600))
    await press('s')
    await move([bar(n), row(0) + 35])
  }
  async function extend(key, target, total) {
    await move(target, 950)
    await page.keyboard.down(key)
    await page.mouse.click(...target)
    await page.keyboard.up(key)
    await count(total).waitFor()
  }
  async function openEditor(linked) {
    await move(targets.copy, 850)
    await wait(500)
    await page.mouse.dblclick(...here())
    await wave.waitFor()
    await dialog.getByTitle(linked ? 'Save changes to the library and every linked timeline clip'
      : 'Save changes to this timeline clip only', { exact: true }).waitFor()
    await wait(400)
  }
  async function closeEditor(name, speech) {
    await point(tool(name), 950)
    await wait(Math.max(800, speech - 1700))
    await tool(name).click()
    await dialog.waitFor({ state: 'hidden' })
  }
  async function clipCommand(target, submenu, name, speech) {
    await tap(...targets.copy, 'right')
    await point(menu(submenu))
    const command = menu(name)
    const [x, y] = await centre(command)
    targets[target] = [x, y]
    await move([x, here()[1]], 450)
    await move([x, y], 450)
    await wait(Math.max(1000, speech - 2950))
    await command.click()
    await page.getByRole('menu').first().waitFor({ state: 'hidden' })
  }
  const onWave = (x, y) => [waveform.x + waveform.width * x, waveform.y + 18 + (waveform.height - 18) * y]
  return {
    crop: { x: 0, y: 0, ...viewport }, targets,
    actions: {
      async import({ speech }) {
        await wait(Math.max(400, speech * 0.4 - 850))
        await click(importer, 850)
        await title('Track already has a clip').waitFor()
        await tile.getByTitle('Detected key').waitFor({ timeout: 120000 })
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        await button('Play').waitFor()
        targets.source = await centre(tile)
        barWidth = 24000 / Number(await bpm.inputValue())
        if (!(bar(6) < viewport.width - 20)) throw Error('The first six bars must be visible')
        targets.phrase = [bar(middleBar), row(0)]
        targets.copy = [bar(2), row(1)]
        targets.pair = [bar(3), row(1)]
      },
      async master() {
        await click(track(0).getByTitle(/click to rename$/), 1000)
        await rename('Track name', 'Master')
        await track(0).getByText('Master', { exact: true }).waitFor()
      },
      async preview() {
        await move([targets.source[0] - 80, targets.source[1]], 1100)
        await page.mouse.dblclick(...here())
        await dialog.getByText('Preview', { exact: true }).waitFor()
        await wave.waitFor()
      },
      async 'close-preview'({ speech }) {
        await point(tool('Save Selection to Library'))
        await closeEditor('Close', speech - 600)
      },
      async grid() {
        await point(grid, 950)
        await grid.selectOption({ label: 'Bar' })
      },
      range: () => selectRange(firstBar, endBar),
      listen: () => play(endBar),
      async 'split-start'({ speech }) {
        await press('Escape')
        await button('Play').waitFor()
        await split(firstBar, speech)
      },
      'split-end': ({ speech }) => split(endBar, speech),
      async copy({ speech }) {
        await tap(...targets.phrase)
        await wait(Math.max(650, speech * 0.72 - 600))
        await press('Control+c')
      },
      async 'add-track'() {
        await click(button('Add Track'))
        await track(1).waitFor()
        await tap(bar(1) + 20, ruler)
        await atBar(1)
      },
      async paste() {
        await wait(850)
        await press('Control+v')
        await control('Track already has a clip').waitFor()
        await move(targets.copy)
      },
      async rename() {
        await move([bar(1) + 52, row(1) - 49], 950)
        await page.mouse.dblclick(...here())
        await rename('Clip name', 'Funky Loop')
      },
      async colour() {
        await tap(...targets.copy, 'right')
        const orange = page.getByRole('menu').getByTitle('orange', { exact: true })
        await wait(700)
        targets.colour = await centre(orange)
        await point(orange, 950)
        await wait(1100)
        await orange.click()
        await move([bar(2), row(1) + 80])
      },
      async 'trim-edge'() {
        await drag([bar(3) - 2, row(1)], [bar(2), row(1)])
        await move([bar(2), row(1) + 80])
      },
      async undo() {
        await wait(800)
        await press('Control+z')
        await move([bar(3), row(1) + 55])
      },
      async 'shift-select'({ speech }) {
        await tap(bar(firstBar - 0.4), row(0))
        await wait(speech * 0.4)
        await extend('Shift', [bar(endBar + 0.5), row(0)], 3)
      },
      async 'multi-select'({ speech }) {
        await tap(...targets.phrase)
        await count(3).waitFor({ state: 'hidden' })
        await wait(speech * 0.35)
        await extend('Control', targets.copy, 2)
      },
      async count() {
        targets.count = await centre(count(2))
        await move([targets.count[0] - 75, targets.count[1] - 18], 1100)
      },
      async 'group-lock'({ speech }) {
        await tap(...targets.copy, 'right')
        const lock = menu('Lock 2 Clips')
        targets.group = await centre(lock)
        await point(lock)
        await wait(Math.max(950, speech - 2300))
        await lock.click()
      },
      async unlock({ speech }) {
        await count(2).waitFor()
        await move([bar(1) + 100, row(1) - 34])
        await wait(speech * 0.55)
        await press('Control+l')
      },
      async 'split-master'({ speech }) {
        // A shared save can pick up an exact matching source range. Keep Master in one-bar pieces.
        await split(middleBar, speech)
        await count(2).waitFor({ state: 'hidden' })
      },
      async editor() {
        await openEditor(false)
        waveform = await wave.boundingBox()
        targets.selection = onWave(0.5, 0.5)
        targets.transport = await centre(dialog.getByTitle(/^Loop off/))
        targets.tools = await centre(tool('Reverse'))
        targets.zoom = await centre(dialog.getByTitle('Zoom in (+)'))
        targets.footer = await centre(tool('Save'))
        for (const [key, name] of Object.entries({ warp: 'Warp', pitch: 'Pitch', mode: 'Warp & Pitch Mode', beatGrid: 'Beat grid' })) {
          targets[key] = await centre(panel(name))
        }
      },
      async transport({ speech }) {
        await point(dialog.getByTitle('Play (Space)'))
        await wait(speech * 0.4)
        await point(dialog.getByTitle('Skip to start (Home)'))
        await wait(speech * 0.15)
        await point(dialog.getByTitle('Skip to end (End)'))
      },
      async loop({ speech }) {
        await click(dialog.getByTitle(/^Loop off/))
        await wait(speech * 0.8)
        await click(dialog.getByTitle(/^Loop on/))
      },
      metronome: () => point(dialog.getByLabel('Clip metronome click')),
      async source() {
        await click(tool('Source'))
        await tool('Clip').waitFor()
      },
      async clip() {
        await click(tool('Clip'))
        await tool('Source').waitFor()
      },
      async zoom({ speech }) {
        await click(dialog.getByTitle('Zoom in (+)'))
        await wait(speech * 0.55)
        await click(dialog.getByTitle('Reset zoom (0)'))
      },
      async select() {
        await drag(onWave(0.25, 0.5), onWave(0.75, 0.5))
        if (!await tool('Trim').isEnabled()) throw Error('Expected a waveform selection')
        await point(dialog.getByText('Length:', { exact: true }))
      },
      async gate({ speech }) {
        for (const name of ['Silence', 'Full']) {
          if (!await tool(name).isEnabled()) throw Error(`Expected ${name} to be available`)
          await point(tool(name), 950)
          if (name === 'Silence') await wait(speech * 0.48)
        }
      },
      async trim({ speech }) {
        await click(tool('Trim'))
        await wait(speech * 0.55)
        await press('Control+z')
        await wait(850)
        await press('Control+d')
        await wave.waitFor()
      },
      async volume() {
        await click(tool('Volume'))
        for (const p of [[0.25, 0.18], [0.36, 0.72], [0.54, 0.72], [0.65, 0.18]]) {
          await tap(...onWave(...p))
          await wait(400)
        }
        if (!await dialog.getByTitle('Reset the volume shape to standard').isEnabled()) throw Error('Missing volume points')
      },
      async slice() {
        await click(dialog.getByTitle('Reset the volume shape to standard'))
        await click(tool('Slice'))
        targets.slice = await centre(panel('Slice'))
        await move(onWave(0.4, 0.4), 1100)
      },
      async generate({ speech }) {
        await click(tool('1/4'))
        await wait(speech * 0.48)
        await click(tool('Generate to grid'))
        if (!await tool('Slice to timeline').isEnabled()) throw Error('Expected slice markers')
      },
      timeline: () => point(tool('Slice to timeline')),
      samples: () => point(tool('Slice to samples')),
      async warp({ speech }) {
        await click(tool('Slice'))
        const enable = dialog.getByRole('checkbox', { name: 'Enable Warp' })
        await point(enable, 1000)
        await wait(Math.max(500, speech * 0.5 - 1600))
        await enable.check()
      },
      follow: () => point(panel('Warp').getByText('Follow project BPM')),
      pin: () => point(panel('Warp').getByText('Pin to')),
      stretch: () => point(panel('Warp').getByText('Stretch', { exact: true })),
      async pitch({ speech }) {
        await wait(speech * 0.35)
        await point(panel('Pitch').getByText('Semitones', { exact: true }))
        await wait(speech * 0.22)
        await point(panel('Pitch').getByText('Cents', { exact: true }))
      },
      presets: () => point(panel('Pitch').getByText('Key presets', { exact: true })),
      rhythmic: () => click(tool('rhythmic')),
      tonal: () => click(tool('tonal')),
      complex: () => click(tool('complex')),
      async 'beat-grid'({ speech }) {
        await point(dialog.getByLabel('Beat grid BPM'))
        await wait(speech * 0.6)
        await point(tool('Halve BPM'))
      },
      async double({ speech }) {
        await point(tool('Double BPM'))
        await wait(speech * 0.5)
        await point(dialog.getByLabel('Beat grid BPM'))
      },
      async align({ speech }) {
        await point(tool('Slide grid to align'))
        await wait(speech * 0.43)
        await click(tool('Slide grid to align'))
        await drag(onWave(0.65, 0.5), onWave(0.69, 0.5))
      },
      async nudge({ speech }) {
        await point(tool('Nudge grid 5 milliseconds later'))
        await wait(speech * 0.36)
        await point(tool('Shift grid by half a beat'))
        await wait(speech * 0.3)
        await click(dialog.getByRole('button', { name: /Aligning/ }))
      },
      async effects({ speech }) {
        await click(tool('Reverse'))
        await dialog.getByTitle(/^Reverse on/).waitFor()
        await wait(speech * 0.68)
        await click(tool('Reverse'))
      },
      backspin: () => point(tool('Backspin')),
      'show-brake': () => point(tool('Brake')),
      cancel: ({ speech }) => closeEditor('Cancel', speech),
      reverse: ({ speech }) => clipCommand('reverse', /^Effects\b/, /^Reverse$/, speech),
      restore: ({ speech }) => clipCommand('restore', /^Effects\b/, /^\u2713 Reverse$/, speech),
      link: ({ speech }) => clipCommand('link', /^Library\b/, 'Save Clip to Library', speech),
      async library() {
        const saved = page.getByTestId('library-item').filter({ hasText: 'Funky Loop' })
        await title('Hide saved clips').waitFor()
        targets.saved = await centre(saved)
        await move(targets.saved, 1100)
      },
      async duplicate() {
        await copy()
        await wait(1300)
        await press('d')
        await move([bar(3) + 100, row(1) - 32], 1050)
      },
      shared: () => openEditor(true),
      'close-shared': ({ speech }) => closeEditor('Cancel', speech),
      // Apply only the effect: saving the shared trim rounds it down to whole milliseconds.
      brake: ({ speech }) => clipCommand('brake', /^Effects\b/, /^Brake$/, speech),
      async badges() {
        for (const n of [1, 3]) await move([bar(n) + 110, row(1) - 30], 1200)
      },
      unlink: ({ speech }) => clipCommand('unlink', /^Library\b/, 'Unlink from Library', speech),
      'remove-brake': ({ speech }) => clipCommand('remove-brake', /^Effects\b/, /^\u2713 Brake$/, speech),
      async solo() {
        await click(control('Solo'))
        await control('Unsolo').waitFor()
        await selectRange(1, 5)
      },
      compare: () => play(5),
      async save() {
        await click(control('Unsolo'))
        await press('Escape')
        await save()
      },
    },
    finish: () => checkArrangement(project),
  }
}
