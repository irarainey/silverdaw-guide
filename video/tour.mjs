import { copyFile, cp, mkdir } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const switches = { mute: 'Mute', unmute: 'Unmute', solo: 'Solo', unsolo: 'Unsolo' }
const panels = { library: 'Library', 'track-fx': 'Track FX', 'project-fx': 'Project FX' }

export const director = {
  sources: ['file', 'project'],
  actions: ['import', 'add-track', ...Object.keys(panels), ...Object.keys(switches), 'listen'],
  trackActions: Object.keys(switches),
  listening: ['listen'],
  targets: ['timeline', 'tracks', 'transport', 'panel', 'library', 'track-fx', 'project-fx'],
  instructions: `A file starts in a new project with one empty track: use import first and only once.
    A project starts open at its saved position; never import into it. add-track adds an empty track.
    library, track-fx and project-fx open those panel tabs. mute, unmute, solo and unsolo click the named
    button on track (1-based visible row). Only use existing tracks and states described in the brief.
    listen plays from the current position for duration milliseconds then pauses. hold keeps the current view.
    No other gestures are available. Do not invent file names, project contents, settings or effects.`,
}

export async function prepare(app, page, dir, { source }) {
  const file = source.file ?? source.project
  const local = join(dir, 'source', basename(file))
  await mkdir(dirname(local))
  await copyFile(file, local)
  if (source.project) {
    // Copy project assets, never the entire parent of an arbitrary project file.
    for (const folder of ['stems', 'covers', 'metadata']) {
      try {
        await cp(join(dirname(file), folder), join(dirname(local), folder), { recursive: true })
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
  }
  await app.evaluate(({ dialog, BrowserWindow }, path) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.setContentSize(1408, 792)
    win.webContents.setZoomFactor(0.8)
    win.center()
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [path] })
  }, local)
  const button = name => page.getByRole('button', { name, exact: true })
  await button(source.project ? 'Open Project…' : 'New Project').click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  const divider = page.getByTitle('Drag to resize track header column')
  await divider.waitFor()
  if (source.file) await button('Add Track').click()
  await page.getByTitle(/^Audio output(:| device)/).first().evaluate(el => { el.style.filter = 'blur(8px)' })
  if (!await button('Library').isVisible()) await page.keyboard.press('Control+j')
  await button('Library').waitFor()
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  const box = await divider.boundingBox()
  const centre = async locator => {
    const { x, y, width, height } = await locator.boundingBox()
    return [x + width / 2, y + height / 2]
  }
  const targets = {
    tracks: [box.x / 2, box.y + 90], transport: [viewport.width / 2, box.y / 2],
    timeline: [(box.x + viewport.width) / 2, box.y + box.height / 2],
    panel: [viewport.width / 2, (box.y + box.height + viewport.height) / 2],
  }
  async function click(locator) {
    await locator.waitFor()
    await page.mouse.move(...await centre(locator), { steps: 28 })
    await locator.click()
  }
  const actions = {
    async import() {
      await click(page.getByTitle('Import audio file...'))
      await page.getByTitle('Track already has a clip').waitFor()
      await button('Play').waitFor()
      await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
    },
    async 'add-track'() {
      const headers = page.getByTitle(/click to rename$/)
      const before = await headers.count()
      await click(button('Add Track'))
      await headers.nth(before).waitFor()
    },
    async listen({ duration }) {
      await page.keyboard.press('Space')
      await button('Pause').waitFor()
      await wait(duration)
      if (!await button('Pause').isVisible()) throw Error('Playback ended before the listening cue')
      await page.keyboard.press('Space')
      await button('Pause').waitFor({ state: 'hidden' })
    },
  }
  for (const [action, name] of Object.entries(panels)) {
    targets[action] = await centre(button(name))
    actions[action] = () => click(button(name))
  }
  for (const [action, name] of Object.entries(switches)) {
    actions[action] = async ({ track }) => {
      const row = page.locator('.pointer-events-auto.absolute')
        .filter({ has: page.getByTitle(/click to rename$/) }).nth(track - 1)
      const control = row.getByTitle(name, { exact: true })
      await click(control)
      await control.waitFor({ state: 'hidden' })
    }
  }
  return { actions, targets, crop: { x: 0, y: 0, ...viewport } }
}
