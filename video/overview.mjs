import { copyFile, readFile, readdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

export const director = {
  sources: ['file'],
  sequence: ['import', 'analysis', 'place', 'tempo', 'properties', 'duration', 'trim', 'timeline', 'preferences',
    'waveform', 'zoom', 'grid', 'align', 'playhead', 'marker', 'jump', 'play-controls', 'range', 'transport', 'listen',
    'split-start', 'split-end', 'copy', 'clip-menu', 'add-track', 'rename-track', 'paste', 'rename-clip',
    'colour', 'duplicate', 'lock',
    'volume', 'mute', 'solo', 'loop-range', 'listen-solo', 'track-fx', 'project-fx',
    'change-tempo', 'warp', 'listen-faster', 'unsolo', 'save', 'export-track', 'export'],
  listening: ['listen', 'listen-solo', 'listen-faster'],
  targets: ['library', 'source', 'timing', 'dialog', 'clip', 'grid', 'transport', 'tracks',
    'copy', 'colour', 'edit', 'duration', 'clipMenu', 'warp', 'export'],
  instructions: `Demonstrate an example from a stereo file. Import into Library, show detected key
    and tempo, drag to the timeline. Show Project Properties, editable five-minute default duration,
    Edit > Trim Project to Last Clip, timeline, Preferences, Single waveform, zoom, Bar snapping.
    Align the first beat to bar 2. Place a marker at bar 3 with M and jump back with Ctrl+Left.
    Select bar 3 up to bar 5 and play with Space (listen: duration 4000, actual playback follows tempo).
    Split at both bar lines, copy the clip and show its Edit submenu. Add a second track and click its name
    to rename it New Loop. Paste at bar 1, double-click the title strip to rename the clip Funky Loop. Colour it orange,
    duplicate three times, lock the first copy. Show volume, mute, solo. Select bar 1 up to bar 9.
    Play all eight bars solo (listen-solo: duration 18000). Show Track FX and Project FX at full width.
    Type 120 into BPM and press Enter. Explain the WARP badge on the retimed clips.
    Replay the same selection (listen-faster: duration 16000).
    Turn Solo off, save and export the eight bars at 120 BPM from the second track as WAV.`,
}

export async function prepareSong(app, page, dir, { source, director }, name) {
  const file = join(dir, basename(source.file))
  const project = join(dir, name)
  await copyFile(source.file, file)
  await app.evaluate(({ BrowserWindow, dialog }, { file, save, settings }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.setContentSize(1408, 792)
    win.webContents.setZoomFactor(settings ? 1 : 0.8)
    win.center()
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] })
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: save })
  }, { file, save: `${project}.silverdaw`, settings: director === 'preferences' })

  const button = name => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const title = name => page.getByTitle(name, { exact: true })
  const library = button('Library')
  const panel = page.locator('section').filter({ has: library })
  const tile = panel.locator('.library-item')
  const divider = title('Drag to resize track header column')
  const bpm = page.getByLabel('Project BPM', { exact: true })
  const position = title('Bar.Beat.Sub')
  const track = i => page.locator('.pointer-events-auto.absolute').filter({ has: page.getByTitle(/click to rename$/) }).nth(i)
  const atBar = n => position.and(page.getByText(`${n - 1}.0.0`, { exact: true })).waitFor()
  const centre = async loc => {
    await loc.waitFor()
    const r = await loc.boundingBox()
    return [r.x + r.width / 2, r.y + r.height / 2]
  }
  await button('New Project').click()
  await divider.waitFor()
  if (!await library.isVisible()) await page.keyboard.press('Control+j')
  await library.click()
  const follow = page.getByTitle(/^Follow playback \(on\)/)
  if (director !== 'preferences') {
    if (await follow.isVisible()) await follow.click()
    await page.getByTitle(/^Audio output(:| device)/).first().evaluate(el => { el.style.filter = 'blur(8px)' })
  }
  // Don't record local paths in the export field or completion notifications.
  if (director !== 'preferences') await page.addStyleTag({ content: '[role="dialog"] input.font-mono { filter: blur(12px) }' })
  await page.evaluate(settings => {
    const anonymous = value => value.replace(/(\\Users\\)[^\\]+(?=\\|$)/gi, '$1username')
    function maskPath(text) {
      const el = text.parentElement
      if (!el || !/[a-z]:\\/i.test(text.data)) return
      if (settings && el.matches('[role="tabpanel"] code[title]') && /\\Users\\/i.test(text.data)) {
        const safe = anonymous(text.data)
        if (text.data !== safe) text.data = safe
        el.title = safe
      } else el.style.filter = 'blur(12px)'
    }
    new MutationObserver(changes => {
      if (settings) {
        for (const field of document.querySelectorAll('[role="tabpanel"] input')) {
          if (/\\Users\\/i.test(field.value)) field.value = anonymous(field.value)
        }
      }
      for (const { target, type, addedNodes } of changes) {
        if (type === 'characterData') maskPath(target)
        for (const node of addedNodes) {
          if (node.nodeType === Node.TEXT_NODE) maskPath(node)
          else {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
            while (walker.nextNode()) maskPath(walker.currentNode)
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true })
  }, director === 'preferences')
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  const box = await divider.boundingBox()
  const origin = box.x + box.width / 2
  const ruler = box.y + 14
  const row = i => box.y + 84 + i * 120
  const grid = page.getByLabel('Timeline snap grid', { exact: true })
  const importer = panel.getByTitle('Import audio files into the library', { exact: true })
  const targets = {
    library: await centre(importer), timing: await centre(bpm),
    dialog: [viewport.width / 2, viewport.height / 2], grid: await centre(grid),
    tracks: [origin / 2, row(1)], clip: [origin + 300, row(0)],
    transport: await centre(page.getByTitle(/^Loop Selection \(off\)/)),
  }
  let pointer = [origin + 120, row(0)]
  await page.mouse.move(...pointer)
  async function move(to, ms = 600) {
    const start = Date.now()
    for (;;) {
      const t = Math.min(1, (Date.now() - start) / ms)
      const k = (1 - Math.cos(Math.PI * t)) / 2
      await page.mouse.move(...pointer.map((x, i) => x + (to[i] - x) * k))
      if (t === 1) break
      await wait(16)
    }
    pointer = to
  }
  const point = async (loc, ms) => move(await centre(loc), ms)
  async function click(loc, ms) {
    await point(loc, ms)
    await loc.click()
  }
  async function tap(x, y, button = 'left') {
    await move([x, y])
    await page.mouse.click(x, y, { button })
  }
  async function rename(label, name) {
    const input = page.getByLabel(label, { exact: true })
    await input.waitFor()
    await move([pointer[0], pointer[1] + 28], 350)
    await input.pressSequentially(name, { delay: 160 })
    await wait(650)
    await input.press('Enter')
    await input.waitFor({ state: 'hidden' })
  }
  async function drag(from, to) {
    await move(from)
    await page.mouse.down()
    await move(to, 1450)
    await page.mouse.up()
  }
  async function openDialog(menu, item) {
    await click(button(menu))
    await wait(500)
    await click(page.getByRole('button', { name: item }))
    await dialog.waitFor()
  }
  async function save() {
    await page.keyboard.press('Control+s')
    await button(name).waitFor()
  }
  async function zoom() {
    const percent = title('Double-click to set the zoom level')
    await point(percent, 950)
    await percent.dblclick()
    const field = page.getByLabel('Timeline zoom (%)')
    await field.fill('50')
    await wait(600)
    await field.press('Enter')
    await page.getByTitle(/Timeline zoom — 50\.0 px\/s/).waitFor()
  }
  return {
    project, viewport, targets, button, title, dialog, library, panel, tile, track, bpm, grid, ruler, row, origin,
    centre, move, point, click, tap, drag, rename, here: () => pointer, atBar, openDialog, importer, save, zoom,
  }
}

export async function prepare(app, page, dir, story) {
  const {
    project, viewport, targets, button, title, dialog, library, panel, tile, track, bpm, grid, ruler, row, origin,
    centre, move, point, click, tap, drag, rename, here, atBar, openDialog, importer, save, zoom,
  } = await prepareSong(app, page, dir, story, 'First Mix')
  const projectLength = page.getByLabel('Project length', { exact: true })
  const control = name => track(1).getByTitle(name, { exact: true })
  const clipTitleY = row(1) - 49
  let barMs
  const bar = n => origin + (n - 1) * barMs * 0.05
  async function selectRange(from, to) {
    await drag([bar(from) + 26, ruler], [bar(to), ruler])
    await button('Play Selection').waitFor()
    await atBar(from)
  }
  async function listen(from, to, playhead = from) {
    await atBar(playhead)
    await page.keyboard.press('Space')
    await button('Pause').waitFor()
    await button('Play Selection').waitFor({ timeout: (to - from) * barMs + 5000 })
    await atBar(to)
    await wait(300)
  }
  async function split(n, speech) {
    await tap(bar(4), row(0))
    await wait(Math.max(500, speech * 0.4 - 600))
    await tap(bar(n), ruler)
    await atBar(n)
    await wait(Math.max(950, speech * (n === 3 ? 0.48 : 0.21) - 600))
    await page.keyboard.press('s')
  }
  async function rack(name, module) {
    await click(button(name))
    const region = panel.getByRole('region', { name: module, exact: true })
    await region.waitFor()
    const overflow = await panel.locator('.fx-rack').evaluate(el => el.scrollHeight - el.clientHeight)
    if (overflow > 0) {
      const handle = await centre(panel.getByTitle('Drag to resize', { exact: true }))
      await drag(handle, [handle[0], handle[1] - overflow - 6])
    }
    await point(region)
  }
  return {
    crop: { x: 0, y: 0, ...viewport }, targets,
    actions: {
      async import() {
        await point(importer, 1100)
        await wait(950)
        await importer.click()
        await tile.waitFor()
        await tile.getByTitle('Detected key').waitFor({ timeout: 120000 })
        await tile.getByTitle(/tempo/i).first().waitFor()
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        targets.source = await centre(tile)
      },
      async analysis() {
        const key = await tile.getByTitle('Detected key').innerText()
        const tempo = parseFloat(await tile.getByTitle(/tempo/i).first().innerText())
        if (key !== 'Bb major' || !(tempo > 100 && tempo < 101)) throw Error('Check the narrated key and tempo')
        for (const badge of [tile.getByTitle(/tempo/i).first(), tile.getByTitle('Detected key')]) {
          const [x, y] = await centre(badge)
          console.log(`Library: ${await badge.innerText()}`)
          await move([x, y + 23], 900)
          await wait(750)
        }
      },
      async place() {
        await click(button('Add Track'))
        await track(0).waitFor()
        await drag(targets.source, [origin + 12, row(0)])
        await title('Track already has a clip').waitFor()
        await button('Play').waitFor()
        const detected = parseFloat(await tile.getByTitle(/tempo/i).first().innerText())
        await page.waitForFunction(value => Math.abs(Number(document.querySelector('[aria-label="Project BPM"]').value) - value) < 0.02, detected)
        barMs = 240000 / Number(await bpm.inputValue())
        if (bar(9) >= viewport.width - 20) throw Error('Bar 9 must be visible at 50% zoom')
        targets.copy = [bar(2), row(1)]
        console.log(`First clip set tempo to ${await bpm.inputValue()} BPM`)
      },
      async tempo() {
        await point(bpm, 950)
        await wait(1100)
        await point(projectLength)
      },
      async properties() {
        await openDialog('File', /^Project Properties/)
        await dialog.getByText('Project duration', { exact: true }).waitFor()
      },
      async duration() {
        const field = dialog.getByText('Project duration', { exact: true }).locator('..').locator('input')
        targets.duration = await centre(field)
        await click(field)
        if (!/^0?5:00$/.test(await field.inputValue())) throw Error('Expected the default five-minute duration')
      },
      async trim({ speech }) {
        await click(dialog.getByRole('button', { name: 'Cancel', exact: true }))
        const before = await projectLength.inputValue()
        await click(button('Edit'))
        const trim = page.getByRole('button', { name: /^Trim Project to Last Clip/ })
        targets.edit = await centre(trim)
        await point(trim, 900)
        await wait(Math.max(1600, speech - 2800))
        await trim.click()
        await page.waitForFunction(old => document.querySelector('[aria-label="Project length"]').value !== old, before)
        console.log(`Project length: ${before} to ${await projectLength.inputValue()}`)
      },
      async timeline() {
        await move([origin + 85, row(0)])
        await move([origin + 670, row(0)], 1900)
      },
      async preferences() {
        await openDialog('Edit', /^Preferences/)
        await click(dialog.getByRole('tab', { name: 'General' }))
        await point(dialog.getByText('Left and right', { exact: true }))
      },
      async waveform() {
        await click(dialog.getByText('Single waveform', { exact: true }))
        await wait(800)
        await click(dialog.getByRole('button', { name: 'Save', exact: true }))
        await dialog.waitFor({ state: 'hidden' })
        await move(targets.clip)
      },
      zoom,
      async grid() {
        await point(grid)
        await wait(850)
        await grid.selectOption({ label: 'Bar' })
      },
      async align() {
        await drag([bar(2), row(0)], [bar(3) - 16, row(0)])
        await move([bar(2), ruler])
      },
      async playhead() {
        await tap(bar(3), ruler)
        await atBar(3)
        await move([bar(3), row(0) + 48], 1050)
      },
      async marker({ speech }) {
        await wait(900)
        await page.keyboard.press('m')
        await wait(Math.max(750, speech * 0.45 - 900))
        await tap(bar(5), ruler)
        await atBar(5)
        await move([bar(3), ruler + 30])
      },
      async jump({ speech }) {
        await wait(Math.max(900, speech * 0.6))
        await page.keyboard.press('Control+ArrowLeft')
        await atBar(3)
      },
      'play-controls': () => point(button('Play')),
      range: () => selectRange(3, 5),
      async transport() {
        await point(button('Play Selection'))
        await wait(750)
        await point(page.getByTitle(/^Loop Selection \(off\)/))
      },
      listen: () => listen(3, 5),
      async 'split-start'({ speech }) {
        await page.keyboard.press('Escape')
        await button('Play').waitFor()
        await split(3, speech)
      },
      'split-end': ({ speech }) => split(5, speech),
      async copy({ speech }) {
        await tap(bar(4), row(0))
        await wait(Math.max(650, speech * 0.72 - 600))
        await page.keyboard.press('Control+c')
      },
      async 'clip-menu'({ speech }) {
        await tap(bar(4), row(0), 'right')
        const item = name => page.getByRole('menuitem', { name })
        await wait(850)
        await point(item(/^Edit\b/), 850)
        const copy = item(/^Copy\b/)
        const paste = item(/^Paste\b/)
        targets.clipMenu = await centre(copy)
        await paste.waitFor()
        await wait(650)
        await move([targets.clipMenu[0], here()[1]])
        await point(copy, 450)
        await wait(700)
        await point(paste, 450)
        await wait(Math.max(950, speech - 5100))
        await page.keyboard.press('Escape')
        await copy.waitFor({ state: 'hidden' })
      },
      async 'add-track'() {
        await click(button('Add Track'))
        await track(1).waitFor()
        await tap(bar(1) + 20, ruler)
        await atBar(1)
      },
      async 'rename-track'() {
        await click(track(1).getByTitle(/click to rename$/), 1100)
        await rename('Track name', 'New Loop')
        await track(1).getByText('New Loop', { exact: true }).waitFor()
      },
      async paste() {
        await wait(550)
        await page.keyboard.press('Control+v')
        await control('Track already has a clip').waitFor()
        await move(targets.copy)
      },
      async 'rename-clip'({ speech }) {
        await move([bar(1) + 52, clipTitleY], 1100)
        await wait(Math.max(650, speech * 0.42 - 1100))
        await page.mouse.dblclick(...here())
        await rename('Clip name', 'Funky Loop')
      },
      async colour() {
        await tap(...targets.copy, 'right')
        const swatch = page.getByRole('menu').getByTitle('orange', { exact: true })
        await wait(800)
        await point(swatch)
        console.log(`Colour: ${await swatch.getAttribute('title')}`)
        targets.colour = here()
        await wait(1100)
        await swatch.click()
        await move([bar(2), row(1) + 80])
      },
      async duplicate() {
        await tap(...targets.copy)
        for (let i = 0; i < 3; i++) {
          await wait(800)
          await page.keyboard.press('d')
          await move([bar(4 + 2 * i), row(1) + 80], 550)
        }
      },
      async lock() {
        await tap(...targets.copy)
        await wait(700)
        await page.keyboard.press('Control+l')
        await move([bar(1) + 12, row(1) - 50])
      },
      async volume() {
        await point(track(1).locator('.track-volume'))
        const gain = track(1).getByTitle(/double-click to type a dB value/)
        await point(gain)
        await gain.dblclick()
        const input = page.getByLabel('Track volume (dB)')
        await input.fill('-3')
        await wait(650)
        await input.press('Enter')
        await control('Mute').waitFor()
      },
      async mute() {
        await click(control('Mute'))
        await control('Unmute').waitFor()
        await wait(1500)
        await click(control('Unmute'))
      },
      async solo() {
        await click(control('Solo'))
        await control('Unsolo').waitFor()
      },
      'loop-range': () => selectRange(1, 9),
      async 'listen-solo'() {
        await control('Unsolo').waitFor()
        await listen(1, 9)
      },
      async 'track-fx'() {
        await point(control('Show track effects'))
        await rack('Track FX', 'Tone')
      },
      'project-fx': () => rack('Project FX', 'Reverb'),
      async 'change-tempo'({ speech }) {
        await click(library)
        await click(bpm, 1100)
        await wait(Math.max(500, speech * 0.5 - 1700))
        await bpm.pressSequentially('120', { delay: 260 })
        await wait(1000)
        await bpm.press('Enter')
        if (Number(await bpm.inputValue()) !== 120) throw Error('Tempo did not change to 120 BPM')
        barMs = 2000
        // Point just below the badge on the first unlocked repeat.
        targets.warp = [bar(3) + 90, clipTitleY]
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        await button('Play Selection').waitFor()
      },
      warp: () => move([targets.warp[0], clipTitleY + 26], 1400),
      async 'listen-faster'() {
        await control('Unsolo').waitFor()
        // Play Selection restarts at bar one even though playback stopped at bar nine.
        await listen(1, 9, 9)
      },
      unsolo: () => click(control('Unsolo')),
      save,
      async 'export-track'() {
        const icon = control('Export this track…')
        targets.export = await centre(icon)
        await point(icon)
        await wait(1100)
        await icon.click()
        await dialog.getByRole('button', { name: /^Tracks:/ }).waitFor()
      },
      async export({ speech }) {
        const range = dialog.getByRole('checkbox', { name: 'Export selected range only' })
        await click(range)
        if (!await range.isChecked()) throw Error('Range export not selected')
        await wait(Math.max(1200, speech * 0.67 - 1200))
        await click(dialog.getByRole('button', { name: 'Export', exact: true }))
        await dialog.waitFor({ state: 'hidden' })
        await page.waitForFunction(() => !document.querySelector('[role="progressbar"]'))
        await wait(1200)
      },
    },
    async finish() {
      const { project: doc } = JSON.parse(await readFile(join(project, 'First Mix.silverdaw'), 'utf8'))
      const tracks = doc.$children.filter(t => t.$type === 'TRACK')
      const [original, copies] = tracks.map(track => track.$children.filter(c => c.$type === 'CLIP')
        .sort((a, b) => a.offsetMs - b.offsetMs))
      const item = doc.$children.find(t => t.$type === 'LIBRARY').$children[0]
      const marker = doc.$children.find(t => t.$type === 'MARKERS')?.$children[0]
      const length = 240000 / doc.bpm
      const onBar = (ms, n) => Math.abs(ms - (n - 1) * length) < 1
      // Offsets use project time; source trim points and durations keep their original tempo.
      const scale = item.bpm / doc.bpm
      const anchor = (item.beatAnchorSec * 1000 % (60000 / item.bpm)) * scale
      if (doc.bpm !== 120 || !onBar(marker?.positionMs, 3)) throw Error('Check the new tempo and bar 3 marker')
      if (tracks.length !== 2 || tracks[1].name !== 'New Loop' || original.length !== 3 || copies.length !== 4 ||
          !onBar(original[0].offsetMs + anchor, 2) || !onBar(original[1].offsetMs, 3) ||
          !onBar(original[2].offsetMs, 5) || !copies[0].locked ||
          copies.some((c, i) => c.clipName !== 'Funky Loop' || !c.warpEnabled || !onBar(c.offsetMs, 1 + 2 * i) ||
            !onBar(c.offsetMs + c.durationMs * scale, 3 + 2 * i) ||
            c.colorIndex !== 2 || c.libraryItemId !== original[1].libraryItemId || c.inMs !== original[1].inMs) ||
          !(Math.abs(20 * Math.log10(tracks[1].gain) + 3) < 0.01) ||
          tracks.some(t => t.muted || t.soloed)) throw Error('Check the clip edits and track controls')
      const files = await readdir(join(project, 'export'), { recursive: true })
      const wavs = files.filter(f => f.endsWith('.wav'))
      if (wavs.length !== 1 || basename(wavs[0]) !== 'New Loop.wav' ||
          !onBar(doc.viewTimelineSelectionStartMs ?? 0, 1) ||
          !onBar(doc.viewTimelineSelectionEndMs, 9)) throw Error('Expected an eight-bar New Loop export')
      console.log(`Exported ${wavs[0]}`)
    },
  }
}
