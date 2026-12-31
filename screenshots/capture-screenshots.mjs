import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import { _electron as electron } from 'playwright-core'
import { captureRecordingExamples } from './recording-screenshots.mjs'
import { captureRulerExamples } from './ruler-screenshots.mjs'
import { captureProjectExamples } from './project-screenshots.mjs'
import { captureStemExamples } from './stem-screenshots.mjs'

// Review the scenes against the tagged UI before targeting a new guide series.
const release = '2.1.0'
const pace = Number(process.env.SILVERDAW_SCREENSHOT_PAUSE_MS ?? 1200)
if (!Number.isFinite(pace) || pace < 0) throw new Error('SILVERDAW_SCREENSHOT_PAUSE_MS must be a non-negative number')
const series = release.split('.').slice(0, 2).join('.')
const output = fileURLToPath(new URL(`../docs/public/${series}/images/`, import.meta.url))
const [binary, project = join(homedir(), 'Silverdaw', 'Projects', 'California Mashup')] = process.argv.slice(2)
if (process.argv.length > 4) {
  throw new Error('Usage: npm run screenshots -- ["C:\\path\\to\\Silverdaw.exe" ["C:\\project folder"]]')
}

const guide = new URL(`../docs/${series}/guide/`, import.meta.url)
const manifest = await readFile(new URL('../docs/.vitepress/versions.ts', import.meta.url), 'utf8')
if (manifest.match(/export const latestVersion = '([^']+)'/)?.[1] !== series) {
  throw new Error(`Release ${release} does not target the current guide. Review the scenes before capturing.`)
}
const expected = new Set()
for (const page of await readdir(guide)) {
  if (!page.endsWith('.md')) continue
  const text = await readFile(new URL(page, guide), 'utf8')
  for (const [, path] of text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    const prefix = `/${series}/images/`
    if (!path.startsWith(prefix) || !path.endsWith('.png')) {
      throw new Error(`Unexpected screenshot path in ${page}: ${path}`)
    }
    const scene = path.slice(prefix.length, -4)
    if (expected.has(scene)) throw new Error(`Duplicate screenshot in ${page}: ${scene}`)
    expected.add(scene)
  }
}
const themes = ['dark', 'light']
async function captureTheme(theme, work, executable) {
  const profile = join(work, 'profile')
  const files = (await readdir(project, { withFileTypes: true }))
    .filter(entry => entry.isFile() && entry.name.endsWith('.silverdaw'))
  if (files.length !== 1) throw new Error(`Expected one .silverdaw file in ${project}`)
  const copy = join(work, 'project')
  await cp(resolve(project), copy, { recursive: true })
  await mkdir(profile)
  await writeFile(join(profile, 'preferences.json'), JSON.stringify({
    paths: { defaultProjectDir: work }, ui: { theme },
  }))
  const projectFile = join(copy, files[0].name)
  const document = JSON.parse(await readFile(projectFile, 'utf8'))
  // Frame the vocal filter sweep and adjacent phrases in the disposable copy.
  document.project.viewPxPerSecond = 100
  document.project.viewScrollX = 1530
  await writeFile(projectFile, JSON.stringify(document))
  function* projectNodes(node) {
    yield node
    for (const child of node.$children ?? []) yield* projectNodes(child)
  }
  const nodes = [...projectNodes(document.project)]
  const song = nodes.find(node => node.kind === 'source' && node.filePath)
  if (!song) throw new Error('No imported source track for the Files scene')
  const music = join(work, 'Music')
  await mkdir(music)
  await cp(song.filePath, join(music, 'California Soul.mp3'))
  const app = await electron.launch({
    executablePath: resolve(executable),
    // Let Silverdaw's theme control both the CSS and the timeline canvas.
    colorScheme: null,
    slowMo: pace,
    args: [`--user-data-dir=${profile}`],
    env: Object.fromEntries(Object.entries(process.env).filter(([key]) =>
      !['ELECTRON_RENDERER_URL', 'ELECTRON_RUN_AS_NODE'].includes(key.toUpperCase()))),
    timeout: 60_000,
  })
  const child = app.process()
  try {
    return await captureScenes({ app, child, theme, work, document, nodes, copy, projectFile, music })
  } finally {
    if (child.exitCode === null && child.signalCode === null) await app.close()
  }
}

async function captureScenes({ app, child, theme, work, document, nodes, copy, projectFile, music }) {
  const images = new Map()
  let scene = 'launch'
  const faults = []
  function fault(message) {
    const detail = `[${theme}: ${scene}] ${message}`
    faults.push(detail)
    console.error(detail)
  }
  // Electron's native JS error box isn't a Playwright page error. Observe the
  // main process too, without handling the exception or altering app behaviour.
  child.stderr.setEncoding('utf8').on('data', text => {
    if (text.includes('[guide:main-error]')) fault(text.trim())
  })
  await app.evaluate(() => {
    process.on('uncaughtExceptionMonitor', error =>
      process.stderr.write(`[guide:main-error] ${error.stack ?? error}\n`))
  })
  const exited = new Promise(resolve => child.once('exit', (code, signal) => resolve({ code, signal })))
  const version = await app.evaluate(({ app }) => app.getVersion())
  if (version !== release) throw new Error(`Expected Silverdaw ${release}, found ${version}`)
  const page = await app.firstWindow()
  page.on('pageerror', error => fault(error.stack ?? error.message))
  page.on('crash', () => fault('Renderer crashed'))
  page.setDefaultTimeout(30_000)
  const display = await app.evaluate(({ BrowserWindow, screen }) => {
    const win = BrowserWindow.getAllWindows()[0]
    const { bounds } = screen.getDisplayMatching(win.getBounds())
    win.setFullScreen(true)
    return bounds
  })
  await page.waitForFunction(({ width, height }) =>
    Math.abs(innerWidth - width) <= 1 && Math.abs(innerHeight - height) <= 1, display)
  console.log(`Fullscreen: ${display.width} x ${display.height} display units`)
  // Also handles shutdown, when Playwright is no longer issuing page actions.
  await page.evaluate(() => {
    const answered = new WeakSet()
    const discard = () => {
      const modal = document.querySelector('[role="dialog"][aria-labelledby="unsaved-title"]')
      if (!modal || answered.has(modal)) return
      const no = Array.from(modal.querySelectorAll('button')).find(button => button.textContent.trim() === "Don't Save")
      if (no) {
        answered.add(modal)
        no.click()
      }
    }
    new MutationObserver(discard).observe(document.body, { childList: true, subtree: true })
    discard()
  })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const card = dialog.locator('.dialog-card')
  async function frame(name, box, margin = 0) {
    scene = name
    if (faults.length) throw new Error(faults.join('\n'))
    await pause(pace)
    await page.evaluate(async theme => {
      await document.fonts.ready
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
      if (document.documentElement.dataset.theme !== theme) throw new Error(`Expected ${theme} theme`)
    }, theme)
    const viewport = display
    const x = Math.max(0, Math.floor(box.x - margin))
    const y = Math.max(0, Math.floor(box.y - margin))
    const width = Math.min(viewport.width, Math.ceil(box.x + box.width + margin)) - x
    const height = Math.min(viewport.height, Math.ceil(box.y + box.height + margin)) - y
    images.set(name, await page.screenshot({ animations: 'disabled', clip: { x, y, width, height } }))
    console.log(`Captured ${theme}: ${name}`)
  }
  async function capture(name, locator, margin = 0) {
    await locator.waitFor()
    await frame(name, await locator.boundingBox(), margin)
  }
  async function captureGroup(name, controls, margin) {
    const boxes = await Promise.all(controls.map(control => control.boundingBox()))
    if (boxes.some(box => !box)) throw new Error(`Missing control in ${name}`)
    const x = Math.min(...boxes.map(b => b.x))
    const y = Math.min(...boxes.map(b => b.y))
    await frame(name, {
      x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x,
      height: Math.max(...boxes.map(b => b.y + b.height)) - y,
    }, margin)
  }
  const captureDialog = (name, surface = card) => capture(name, surface, 36)

  await button('New Project').waitFor({ timeout: 60_000 })
  await page.locator(`html[data-theme="${theme}"]`).waitFor()
  // The startup picker fills the window; frame its controls and surrounding background.
  await capture('startup', dialog.locator('div:has(> header #startup-title)'), 36)
  // Drive the real Open Project workflow without interacting with the OS file picker.
  await app.evaluate(({ dialog }, path) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [path] })
  }, projectFile)
  await button('Open Project…').click()
  await dialog.waitFor({ state: 'hidden' })
  const divider = page.getByTitle('Drag to resize track header column')
  await divider.waitFor()
  const box = await divider.boundingBox()
  await page.getByTitle('Vocals — click to rename', { exact: true }).waitFor()
  await page.getByTitle('Hide automation lanes', { exact: true }).first().waitFor()
  await capture('timeline-arranging', divider.locator('..'))
  const vocalHeader = page.locator('.pointer-events-auto.absolute').filter({
    has: page.getByTitle('Vocals — click to rename', { exact: true }),
  })
  await capture('window-track-header', vocalHeader)
  await frame('mixing-automation', { x: 0, y: box.y, width: 1060, height: 228 })
  const y = box.y + 14 // Midpoint of the released UI's 28px timeline ruler.
  await page.mouse.move(box.x + 100, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 380, y, { steps: 20 })
  await page.mouse.up()
  const loop = page.getByTitle(/^Loop Selection \(/)
  if ((await loop.getAttribute('title')).includes('(off)')) await loop.click()
  const control = await page.getByTitle(/^Loop Selection \(on\)/).boundingBox()
  if (!control) throw new Error('Timeline range did not enter loop mode')
  const top = Math.floor(control.y - 6)
  await frame('timeline-range', { x: 0, y: top, width: 1440, height: Math.min(420, box.y + box.height - top) })
  await button('File').click()
  await page.getByRole('button', { name: /^Export Mixdown/ }).click()
  const selectionOnly = dialog.getByRole('checkbox', { name: 'Export selected range only' })
  await dialog.getByRole('radio', { name: 'No fade' }).check()
  await selectionOnly.check()
  const ending = dialog.getByRole('group', { name: 'Tail or fade' }).locator('..')
  await capture('export-selected-range', ending, 8)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.mouse.click(box.x + 100, y)
  await button('Edit').click()
  await page.getByRole('button', { name: /^Preferences/ }).click()
  for (const [tab, name] of [['General', 'preferences'], ['Timeline', 'preferences-timeline'], ['Effects', 'preferences-effects']]) {
    await dialog.getByRole('tab', { name: tab, exact: true }).click()
    await captureDialog(name)
  }
  await dialog.getByRole('tab', { name: 'Audio', exact: true }).click()
  await dialog.getByRole('button', { name: 'Rescan output devices' }).waitFor()
  await captureDialog('preferences-audio')
  await dialog.getByRole('tab', { name: 'Developer' }).click()
  await button('Open MIDI Monitor…').click()
  const monitor = page.getByRole('dialog', { name: 'MIDI Monitor' })
  await monitor.getByRole('heading', { name: 'Startup positions' }).waitFor()
  await captureDialog('midi-monitor', monitor.locator('.dialog-card'))
  await monitor.getByRole('button', { name: 'Close' }).click()
  await monitor.waitFor({ state: 'hidden' })
  await button('Clear Caches…').click()
  const caches = page.getByRole('alertdialog', { name: 'Clear Application Caches' })
  await captureDialog('preferences-caches', caches.locator('.dialog-card'))
  await caches.getByRole('button', { name: 'Cancel' }).click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await button('File').click()
  await page.getByRole('button', { name: /^Project Properties/ }).click()
  await captureDialog('project-properties')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await button('File').click()
  await page.getByRole('button', { name: /^Export Mixdown/ }).click()
  await dialog.getByLabel('Format', { exact: true }).selectOption('wav')
  await dialog.getByRole('radio', { name: 'Trim to end of last clip' }).check()
  await dialog.getByRole('radio', { name: 'No fade' }).check()
  const outputFile = dialog.getByLabel('Output file', { exact: true })
  await outputFile.fill('C:\\Projects\\California Mashup\\mixdown\\California Mashup.wav')
  await outputFile.blur()
  await captureDialog('export-dialog')
  await dialog.getByRole('radio', { name: 'Fade out' }).check()
  const fade = dialog.getByLabel('Fade duration (seconds)')
  await fade.fill('2.5')
  await fade.blur()
  await capture('export-fade', ending, 8)
  const loudness = dialog.getByRole('combobox', { name: 'Loudness' })
  await loudness.selectOption('custom')
  await dialog.getByRole('spinbutton', { name: 'Target LUFS' }).waitFor()
  await dialog.getByRole('button', { name: 'Decrease ceiling dBTP' }).waitFor()
  await capture('export-custom-loudness', loudness.locator('..'), 8)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await button('File').click()
  await page.getByRole('button', { name: /^Export Tracks/ }).click()
  await dialog.getByLabel('Output folder', { exact: true }).fill('C:\\Projects\\California Mashup\\export')
  const tracks = dialog.getByRole('button', { name: /^Tracks:/ })
  await tracks.click()
  await dialog.getByLabel('Select all tracks').uncheck()
  await dialog.getByLabel('Vocals', { exact: true }).check()
  await captureDialog('export-track-picker')
  await tracks.click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()

  const library = button('Library')
  if (!(await library.isVisible())) await page.keyboard.press('Control+j')
  const panel = page.locator('section').filter({ has: library })
  // Use the real splitter and measure the rendered rack at native display scale.
  // Keep the resulting panel height when returning to the Library for the overview.
  for (const tab of ['Project FX', 'Track FX']) {
    await button(tab).click()
    const rack = panel.locator('.fx-rack')
    await rack.waitFor()
    const overflow = await rack.evaluate(el => el.scrollHeight - el.clientHeight)
    if (overflow > 0) {
      const handle = await panel.getByTitle('Drag to resize', { exact: true }).boundingBox()
      const x = handle.x + handle.width / 2
      const y = handle.y + handle.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x, y - overflow - 6, { steps: 12 })
      await page.mouse.up()
      if (await rack.evaluate(el => el.scrollHeight > el.clientHeight + 1)) {
        throw new Error(`${tab} controls do not fit at this display resolution`)
      }
    }
  }
  await library.click()
  const filter = page.getByPlaceholder('Filter library', { exact: false })
  await filter.waitFor()
  const source = panel.locator('.library-item').filter({ has: page.getByText('California Soul', { exact: true }) })
  await source.waitFor()
  await page.waitForFunction(() => {
    const cover = document.querySelector('[data-library-item-name="California Soul"] img')
    return cover?.complete && cover.naturalWidth > 0
  })
  await capture('window-overview', page.locator('body'))
  await captureGroup('window-bottom-panel', [button('Files'), button('Project FX')], 7)
  await captureGroup('library-panel', [panel.locator('header'), ...await panel.locator('.library-item').all()], 6)
  await button('Files').click()
  await app.evaluate(({ dialog }, path) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [path] })
  }, music)
  await page.getByTitle('Add a folder to the file browser').click()
  const folder = panel.getByRole('treeitem', { name: /Music/ }).first()
  await folder.waitFor()
  if (await folder.getAttribute('aria-expanded') !== 'true') await folder.click()
  const file = panel.getByRole('treeitem').filter({ hasText: 'California Soul' })
  await file.waitFor()
  await captureGroup('files-browser', [panel.locator('header').first(), file], 6)
  await file.click({ button: 'right' })
  const detect = page.getByRole('menuitem', { name: 'Detect BPM and Key' })
  await detect.hover()
  await capture('files-detect', page.getByRole('menu').first(), 18)
  await detect.click()
  const tempo = file.getByLabel(/^BPM: \d/)
  await tempo.waitFor({ timeout: 60_000 })
  await file.getByLabel(/^Key: .* (major|minor)/).waitFor()
  await file.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Edit Tags…' }).click()
  const tag = dialog.getByLabel('Add tag', { exact: true })
  await tag.fill('Vocal hook')
  await tag.press('Enter')
  await dialog.getByRole('button', { name: 'Remove Vocal hook' }).waitFor()
  await captureDialog('files-edit-tags', dialog)
  await dialog.getByRole('button', { name: 'Apply' }).click()
  await file.getByText('Vocal hook', { exact: true }).waitFor()
  await button('Manage Tags…').click()
  await dialog.getByLabel('Personal field').selectOption('tags')
  await dialog.getByLabel('New name').fill('Vocal phrase')
  await dialog.getByRole('button', { name: 'Rename' }).waitFor()
  await captureDialog('files-manage-tags', dialog)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  const bpm = Number((await tempo.innerText()).replace('~', ''))
  const addFilter = button('Add file filter')
  const form = page.getByRole('form', { name: 'Add file filter' })
  await addFilter.click()
  await form.getByLabel('Minimum BPM').fill(String(Math.floor(bpm / 10) * 10))
  await form.getByLabel('Maximum BPM').fill(String(Math.ceil(bpm / 10) * 10))
  await form.getByRole('button', { name: 'Add', exact: true }).click()
  await addFilter.click()
  await form.getByLabel('Filter field').selectOption({ label: 'Key' })
  await form.getByLabel('Key comparison').selectOption({ label: 'Equals' })
  await form.getByLabel('Musical key').selectOption({ label: await file.getByLabel(/^Key:/).innerText() })
  await captureGroup('files-filters', [addFilter, form, file], 8)
  await button('Clear all file filters').click()
  await file.getByRole('button', { name: 'Play', exact: true }).click()
  const playing = panel.getByText('Playing', { exact: true })
  await playing.waitFor()
  await captureGroup('files-audition', [playing, file], 8)
  await file.getByRole('button', { name: 'Pause', exact: true }).click()
  await playing.waitFor({ state: 'hidden' })
  await library.click()
  const clip = { x: box.x + 110, y: box.y + 76 } // Short vocal phrase in the saved timeline view.
  await page.mouse.click(clip.x, clip.y, { button: 'right' })
  await page.getByRole('menu').getByText('Open', { exact: true }).hover()
  await page.getByText('Scratch Editor', { exact: true }).click()
  const arm = button('Arm scratch recording')
  await capture('scratch-backing', dialog.getByRole('region', { name: 'Backing accompaniment' }), 6)
  try {
    await arm.click({ timeout: 60_000 })
  } catch (error) {
    throw new Error(`Scratch session did not become ready: ${await dialog.innerText()}`, { cause: error })
  }
  const platter = await page.getByRole('slider', { name: 'Virtual vinyl platter' }).boundingBox()
  const px = fraction => platter.x + platter.width * fraction
  const py = fraction => platter.y + platter.height * fraction
  await page.mouse.move(px(0.3), py(0.3))
  await page.mouse.down()
  // Chop the forward/back strokes into bursts with the virtual crossfader.
  for (const x of [0.5, 0.7, 0.5, 0.3, 0.5, 0.7]) {
    await page.mouse.move(px(x), py(0.3), { steps: 5 })
    await page.keyboard.press('z')
  }
  await page.mouse.up()
  await button('Stop recording').click()
  const notation = page.getByRole('application', { name: 'Scratch notation editor' })
  await notation.getByRole('button', { name: /^Platter point/ }).first().waitFor()
  const cuts = notation.getByRole('button', { name: /^Crossfader point/ })
  await cuts.nth(5).waitFor()
  const points = notation.getByRole('button', { name: /^(Platter|Crossfader) point / })
  const pattern = () => points.evaluateAll(els => els.map(el => el.getAttribute('aria-label')).join('\n'))
  const recorded = await pattern()
  if (!recorded.includes(', 0%') || !recorded.includes(', 100%')) throw new Error('Scratch take is missing open or closed cuts')
  await capture('scratch-pattern', notation, 6)
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await dialog.waitFor({ state: 'hidden', timeout: 60_000 })
  await filter.fill('scratch')
  const savedScratch = panel.locator('[data-library-item-name*="Scratch" i]')
  await savedScratch.click({ button: 'right' })
  await page.getByText('Open in Scratch Editor', { exact: true }).click()
  await cuts.nth(5).waitFor()
  if (await pattern() !== recorded) throw new Error('Reopened scratch does not match the recorded take')
  await captureDialog('scratch-reopened')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await filter.fill('')
  await button('Track FX').click()
  await panel.getByText('Tone', { exact: true }).first().waitFor()
  await capture('quickstart-track-fx', panel)
  await captureGroup('mixing-tone-filter', ['Tone', 'Filter'].map(name =>
    panel.getByRole('region', { name, exact: true })), 6)
  await button('Project FX').click()
  await capture('shared-reverb', panel.getByRole('region', { name: 'Reverb', exact: true }), 6)
  await button('Plugins').click()
  await captureGroup('plugin-discovery', [button('Plugins'), page.getByLabel('Choose a plugin to add'), button('Scan Plugins')], 6)
  await button('Track FX').click()
  await page.mouse.dblclick(clip.x, clip.y)
  await dialog.locator('canvas').first().waitFor()
  await captureDialog('clip-editor')
  const grid = dialog.getByRole('region', { name: 'Beat grid', exact: true })
  await grid.getByRole('button', { name: 'Slide grid to align' }).click()
  await capture('clip-beat-grid', grid, 6)
  await grid.getByRole('button', { name: /Aligning/ }).click()
  const waveform = dialog.locator('canvas').first()
  await dialog.getByRole('button', { name: 'Volume', exact: true }).click()
  const wave = await waveform.boundingBox()
  for (const [x, y] of [[0.25, 0.18], [0.36, 0.72], [0.54, 0.72], [0.65, 0.18]]) {
    await waveform.click({ position: { x: wave.width * x, y: 18 + (wave.height - 18) * y } })
  }
  if (!await dialog.getByTitle('Reset the volume shape to standard').isEnabled()) throw new Error('No envelope to capture')
  await captureGroup('clip-volume-envelope', [waveform, dialog.getByRole('button', { name: 'Volume', exact: true })], 4)
  await dialog.getByTitle('Reset the volume shape to standard').click()
  await dialog.getByRole('button', { name: 'Slice', exact: true }).click()
  const slice = dialog.getByRole('region', { name: 'Slice', exact: true })
  await slice.getByRole('button', { name: '1/4', exact: true }).click()
  await slice.getByRole('button', { name: 'Generate to grid' }).click()
  if (!await slice.getByRole('button', { name: 'Slice to timeline' }).isEnabled()) throw new Error('No slices to capture')
  await captureGroup('clip-slice-markers', [waveform, slice], 6)
  await dialog.getByRole('button', { name: 'Slice', exact: true }).click()
  await dialog.getByRole('checkbox', { name: 'Enable Warp' }).check()
  await dialog.getByRole('button', { name: 'tonal', exact: true }).click()
  await captureGroup('clip-warp-pitch', ['Warp', 'Pitch', 'Warp & Pitch Mode'].map(name =>
    dialog.getByRole('region', { name, exact: true })), 6)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.mouse.click(clip.x, clip.y, { button: 'right' })
  await page.getByText('Transform', { exact: true }).hover()
  await page.getByText('Chop to Grid', { exact: true }).hover()
  await page.getByText('1 bar', { exact: true }).hover()
  await captureGroup('quickstart-chop-to-grid', await page.getByRole('menu').all(), 24)
  await page.keyboard.press('Escape')
  await page.mouse.click(clip.x, clip.y, { button: 'right' })
  await page.getByRole('menuitem', { name: /^Library\b/ }).hover()
  await page.getByRole('menuitem', { name: 'Save as Sample…', exact: true }).click()
  await dialog.getByRole('radiogroup', { name: 'Sample type' }).waitFor()
  await captureDialog('sample-type')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  const addLane = page.getByRole('button', { name: 'Add automation lane' })
  await addLane.first().click()
  await vocalHeader.scrollIntoViewIfNeeded()
  await page.getByTitle('Vocals — click to rename', { exact: true }).waitFor()
  await frame('mixing-two-lanes', { x: 0, y: box.y, width: 1060, height: 308 })
  await captureRecordingExamples({ page, captureDialog, work, bpm: document.project.bpm,
    trackIds: nodes.filter(node => node.$type === 'TRACK').map(node => node.id) })
  // Find the next vocal's left trim handle. Auditioning a file can change
  // the timeline scroll, so its edge isn't at a fixed screen coordinate.
  const seam = await page.evaluate(async box => {
    const y = box.y + 84
    let edge = false
    for (let x = Math.ceil(box.x + 200); x < box.x + 600; x++) {
      const el = document.elementFromPoint(x, y)
      el.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true }))
      await Promise.resolve()
      const resize = getComputedStyle(el).cursor === 'ew-resize'
      if (edge && !resize) return { x: x - 2, y }
      edge = resize
    }
    throw new Error('No vocal trim handle in the visible timeline')
  }, box)
  await page.mouse.move(seam.x, seam.y)
  await page.mouse.down()
  await page.mouse.move(seam.x - 95, seam.y, { steps: 18 })
  await page.mouse.up()
  await page.mouse.click(seam.x - 145, seam.y, { button: 'right' })
  await page.getByText('Crossfade', { exact: true }).hover()
  await page.getByText(/Crossfade to next: Smooth blend/i).waitFor()
  await page.keyboard.press('Escape')
  await frame('timeline-crossfade', { x: seam.x - 200, y: box.y, width: 430, height: 148 })
  await captureRulerExamples({ page, button, frame, box })
  await button('File').click()
  await page.getByRole('button', { name: /^New Project/ }).click()
  await vocalHeader.waitFor({ state: 'hidden' })
  await button('File').click()
  await page.getByRole('button', { name: /^Import from Project/ }).click()
  await dialog.getByRole('button', { name: 'California Mashup', exact: true }).click()
  await dialog.getByRole('checkbox', { name: /Vocals/i }).first().check()
  await captureDialog('import-from-project')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await captureStemExamples({ page, button, dialog, panel, file, source, capture, captureDialog, captureGroup })
  await captureProjectExamples({ page, app, copy, projectFile,
    document, work, button, dialog, capture, captureGroup, frame, box })
  await vocalHeader.waitFor()
  await frame('window-theme', { x: 0, y: 0, width: 1060, height: 390 })
  const gridSelector = page.getByRole('combobox', { name: 'Timeline snap grid' })
  await gridSelector.selectOption({ label: 'Beat' })
  await captureGroup('window-status-bar', [page.getByTitle(/^Timeline zoom —/), gridSelector], 8)
  await button('File').click()
  await page.getByRole('button', { name: /^Audio Sample Report/ }).click()
  const table = dialog.locator('table').first()
  const row = table.locator('tbody tr').first()
  await row.scrollIntoViewIfNeeded()
  // Show a placement, not the source paths and credits above and below it.
  await captureGroup('sample-report-placement', [table.locator('thead'), row], 0)
  await dialog.getByRole('button', { name: 'Close' }).click()
  scene = 'closing the project'
  // Initiate exactly one close. Starting app.close() as well would race the
  // renderer's asynchronous discard response and the app's own shutdown.
  await app.evaluate(({ BrowserWindow }) => { setImmediate(() => BrowserWindow.getAllWindows()[0].close()) })
  let timer
  try {
    const { code, signal } = await Promise.race([
      exited,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Silverdaw did not exit after closing the project')), 30_000) }),
    ])
    if (code !== 0 || signal) throw new Error(`Silverdaw exited with code ${code}, signal ${signal}`)
  } finally {
    clearTimeout(timer)
  }
  if (faults.length) throw new Error(faults.join('\n'))
  const missing = [...expected].filter(name => !images.has(name))
  if (missing.length) throw new Error(`Missing ${theme} screenshots: ${missing.join(', ')}`)
  return images
}

const root = await mkdtemp(join(tmpdir(), 'silverdaw-guide-'))
const sets = new Map()
try {
  let executable = binary
  if (!executable) {
    const archive = `Silverdaw-${release}.zip`
    execFileSync('gh', ['release', 'download', release, '-R', 'irarainey/silverdaw', '-p', archive, '-D', root], { stdio: 'inherit' })
    const extracted = join(root, 'release')
    await mkdir(extracted)
    execFileSync('tar', ['-xf', join(root, archive), '-C', extracted])
    executable = join(extracted, 'Silverdaw.exe')
  }
  for (const theme of themes) {
    const work = join(root, theme)
    await mkdir(work)
    sets.set(theme, await captureTheme(theme, work, executable))
  }
} finally {
  // Chromium gives some Windows cache directories app-only ACLs. Restore
  // owner access on this run's profiles only, never on project or app files.
  try {
    await rm(root, { recursive: true, force: true, maxRetries: 1 })
  } catch (error) {
    if (process.platform !== 'win32' || error.code !== 'EPERM') throw error
    for (const theme of themes) {
      const profile = join(root, theme, 'profile')
      if (existsSync(profile)) execFileSync('icacls.exe', [profile, '/grant', '*S-1-3-4:(OI)(CI)F', '/t', '/l', '/q'])
    }
    await rm(root, { recursive: true, force: true, maxRetries: 2 })
  }
}

// Keep the Markdown URL as the dark default. Publish only complete pairs.
await mkdir(join(output, 'light'), { recursive: true })
for (const name of expected) {
  await writeFile(join(output, `${name}.png`), sets.get('dark').get(name))
  await writeFile(join(output, 'light', `${name}.png`), sets.get('light').get(name))
}
