import { copyFile, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const stems = ['Vocals', 'Drums', 'Bass', 'Other']
const muted = ['Original', 'Vocals', 'Other']

export const director = {
  sources: ['file'],
  sequence: ['import', 'library-source', 'analysis', 'grid', 'beat-grid', 'select-clip',
    'split', 'intro-range', 'preview', 'menu', 'transform',
    'choose-stems', 'parts', 'separate', 'progress', 'library-stems', 'vocals', 'drums', 'bass', 'other',
    'mute', 'range', 'loop', 'play', 'add-other', 'mute-other'],
  listening: ['preview', 'play', 'add-other', 'mute-other'],
  targets: ['import', 'librarySource', 'grid', 'beatGrid', 'barEight', 'menu', 'dialog', 'tracks', 'libraryStems', 'range', 'loopButton'],
  instructions: `Fixed workflow, use every action in sequence. Present the song and bar numbers as an example.
    Import into the timeline, show the source in the Library and point out its automatically detected
    tempo and musical key. Set Bar grid and 80% zoom, show how the detected beats align with the
    timeline grid by default. Never guess a key or tempo. For this example,
    select the clip and click bar 8, split with S, select bars 1-8, preview until bar 8 (duration 16000),
    right-click the first clip, hover Transform, choose Separate Stems, select all four stems using
    Windows ML Intel OpenVINO, start Balanced separation. Show the real progress bar and explain that
    timing depends on the computer and separation options. Show the four Library items, each on its own
    track. Explain each in turn: Vocals (singing), Drums (beat), Bass (bass line), Other (rest of the mix).
    Then mute original, Vocals
    and Other, select bars 4-6, enable Loop Selection, play twice, unmute Other twice, mute Other for two
    more passes (duration 9000 for each pair). These durations are minimums; actual playback follows tempo.`,
}

async function checkProject(path) {
  const { project } = JSON.parse(await readFile(path, 'utf8'))
  const tracks = project.$children.filter(node => node.$type === 'TRACK')
  const [original, ...parts] = tracks
  const clips = track => track.$children.filter(node => node.$type === 'CLIP')
  const [first, second] = clips(original)
  const source = project.$children.find(node => node.$type === 'LIBRARY').$children[0]
  const beat = 60000 / project.bpm
  const anchor = first.offsetMs + source.beatAnchorSec * 1000
  if (!source.key || !source.beats?.length || !(Math.abs(anchor - Math.round(anchor / beat) * beat) < 1)) {
    throw Error('Could not verify the detected key and beat alignment for this example')
  }
  // Use the saved range rather than the rounded BPM displayed in the transport.
  const bar = (project.viewTimelineSelectionEndMs - project.viewTimelineSelectionStartMs) / 2
  if (!project.viewTimelineSelectionLoop || !(bar > 0) ||
      Math.abs(project.viewTimelineSelectionStartMs - 3 * bar) > 1 ||
      !second || Math.abs(second.offsetMs - 7 * bar) > 1 || !original.muted || parts.length !== 4) {
    throw Error('Saved project does not match the bar 8 split and bars 4-6 loop')
  }
  for (const name of stems) {
    const track = parts.find(t => t.name.startsWith(`${name} `))
    const clip = track && clips(track)[0]
    if (!clip || track.soloed || !!track.muted !== muted.includes(name) ||
        Math.abs(clip.offsetMs - first.offsetMs) > 1 || Math.abs(clip.durationMs - first.durationMs) > 1) {
      throw Error(`Unexpected placement or mute state for ${name}`)
    }
  }
  console.log(`Saved ${path}`)
}

export async function prepare(app, page, dir, { source: { file: source } }) {
  const file = join(dir, basename(source))
  await copyFile(source, file)
  await app.evaluate(({ BrowserWindow, dialog }, { file, save }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.setContentSize(1408, 792)
    // Fit all five 120px track rows above the open Library in the recording profile.
    win.webContents.setZoomFactor(0.8)
    win.center()
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] })
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: save })
  }, { file, save: join(dir, 'Rhythm.silverdaw') })

  const button = name => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const option = name => dialog.getByRole('checkbox', { name, exact: true })
  const position = page.getByTitle('Bar.Beat.Sub', { exact: true })
  const grid = page.getByLabel('Timeline snap grid', { exact: true })
  const toggle = page.getByTitle(/^Loop Selection \(off\)/)
  const header = name => page.locator('.pointer-events-auto.absolute').filter({
    has: page.getByTitle(new RegExp(`^${name}\\b.*click to rename$`, 'i')),
  })
  await button('New Project').click()
  await button('Edit').click()
  await page.getByRole('button', { name: /^Preferences/ }).click()
  await dialog.getByRole('tab', { name: 'Stems', exact: true }).click()
  const methods = dialog.getByRole('group', { name: 'Stem separation method' })
  const intel = methods.getByRole('radio', { name: 'Intel OpenVINO' })
  await intel.check({ timeout: 60000 })
  for (const name of ['Vocal model', 'Rhythm model']) {
    await dialog.getByRole('group', { name, exact: true }).getByText(/^(Installed|Located)$/).waitFor()
  }
  if (!await intel.isChecked()) throw Error('Windows ML Intel OpenVINO is required')
  const save = dialog.getByRole('button', { name: 'Save', exact: true })
  if (await save.isEnabled()) await save.click()
  else await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await dialog.waitFor({ state: 'hidden' })
  const follow = page.getByTitle(/^Follow playback \(on\)/)
  if (await follow.isVisible()) await follow.click()
  await page.getByTitle(/^Follow playback \(off\)/).waitFor()
  const library = button('Library')
  await library.click()
  const tiles = page.locator('section').filter({ has: library }).locator('.library-item')
  const sourceTile = tiles.first()
  const keyBadge = sourceTile.getByTitle('Detected key', { exact: true })
  const tempoBadge = sourceTile.getByTitle(/tempo/i).first()
  async function checkLibrary(count) {
    await tiles.nth(count - 1).waitFor()
    const names = await tiles.evaluateAll(items => items.map(item => {
      const { left, top, right, bottom } = item.getBoundingClientRect()
      if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight) {
        throw Error('Library item outside the recording frame')
      }
      return item.dataset.libraryItemName
    }))
    if (names.length !== count || (count === 5 && !stems.every(stem => names.some(name => name.startsWith(`${stem} `))))) {
      throw Error(`Unexpected Library items: ${names.join(', ')}`)
    }
    console.log(`Library in frame: ${names.join(', ')}`)
  }
  await page.waitForFunction(() =>
    document.querySelector('[title="Drag to resize track header column"]')?.getBoundingClientRect().height >= 628)
  await button('Add Track').click()
  const importer = page.getByTitle('Import audio file...')
  await importer.waitFor()
  // Obscure the local playback device name, not the transport or timeline.
  await page.getByTitle(/^Audio output(:| device)/).first().evaluate(el => { el.style.filter = 'blur(8px)' })
  const divider = await page.getByTitle('Drag to resize track header column').boundingBox()
  const ruler = divider.y + 14
  const clip = divider.y + 84
  const origin = divider.x + divider.width / 2
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  const centre = async locator => {
    const box = await locator.boundingBox()
    return [box.x + box.width / 2, box.y + box.height / 2]
  }
  const targets = {
    import: await centre(importer), grid: await centre(grid),
    dialog: [viewport.width / 2, viewport.height / 2],
    tracks: [origin / 2, clip + 240], loopButton: await centre(toggle),
  }
  let pointer = [origin + 100, clip + 80]
  await page.mouse.move(...pointer)
  async function glide(target, ms = 550) {
    const from = Date.now()
    for (;;) {
      const fraction = Math.min(1, (Date.now() - from) / ms)
      const t = (1 - Math.cos(fraction * Math.PI)) / 2
      await page.mouse.move(...pointer.map((value, i) => value + (target[i] - value) * t))
      if (fraction === 1) break
      await wait(16)
    }
    pointer = target
  }
  async function click(locator, ms) {
    await glide(await centre(locator), ms)
    await locator.click()
  }
  const overlay = page.locator('#stem-callouts')
  let stemPoints
  async function showLibraryStems() {
    const descriptions = {
      Vocals: 'The singing',
      Drums: 'The drum beat',
      Bass: 'The bass line',
      Other: 'The rest of the mix',
    }
    stemPoints = await tiles.evaluateAll((items, descriptions) => {
      const boxes = Object.entries(descriptions).map(([name, detail]) => {
        const matches = items.filter(item => item.dataset.libraryItemName.startsWith(`${name} `))
        if (matches.length !== 1) throw Error(`Cannot identify the ${name} Library item`)
        return { name, detail, rect: matches[0].getBoundingClientRect() }
      })
      const layer = document.createElement('div')
      layer.id = 'stem-callouts'
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;font-family:Segoe UI,sans-serif'
      const left = Math.min(...boxes.map(b => b.rect.left))
      const right = Math.max(...boxes.map(b => b.rect.right))
      const top = Math.min(...boxes.map(b => b.rect.top))
      const heading = document.createElement('div')
      heading.textContent = 'Four new stems in the Library, each on its own track'
      heading.style.cssText = `position:absolute;left:${left}px;top:${top - 196}px;width:${right - left}px;
        background:#101d2a;color:white;font-size:27px;font-weight:600;line-height:50px;text-align:center;border-radius:9px`
      layer.append(heading)
      const points = boxes.map(({ name, detail, rect: r }) => {
        const frame = document.createElement('div')
        frame.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;
          outline:3px solid #5eead4;border-radius:6px;transition:opacity 150ms`
        const card = document.createElement('div')
        card.style.cssText = `position:absolute;top:-138px;width:100%;padding:9px 0;background:#101d2a;
          border-bottom:3px solid #5eead4;border-radius:7px;color:white;text-align:center;font-size:20px;line-height:28px`
        const title = document.createElement('strong')
        title.textContent = name
        title.style.cssText = 'display:block;color:#5eead4;font-size:24px;line-height:31px'
        card.append(title, detail)
        const line = document.createElement('div')
        line.style.cssText = 'position:absolute;bottom:100%;left:50%;height:58px;width:3px;background:#5eead4'
        frame.append(line, card)
        layer.append(frame)
        return [r.left + r.width / 2, r.top + r.height / 2]
      })
      document.body.append(layer)
      return points
    }, descriptions)
    targets.libraryStems = [stemPoints.reduce((sum, p) => sum + p[0], 0) / stemPoints.length, stemPoints[0][1]]
    await glide(targets.libraryStems, 900)
  }
  async function highlightStem(index) {
    await overlay.evaluate((layer, active) => {
      Array.from(layer.children).slice(1).forEach((el, i) => {
        el.style.opacity = i === active ? '1' : '0.72'
        el.style.outlineWidth = i === active ? '5px' : '2px'
      })
    }, index)
    await glide(stemPoints[index], 450)
  }
  const transform = page.getByText('Transform', { exact: true })
  const separateStems = page.getByText('Separate Stems', { exact: true })
  const progress = page.getByRole('alertdialog', { name: 'Separating Stems' })
  let barWidth, barMs, original
  // The ruler begins at 1. Bar.Beat.Sub reports the zero-based musical position.
  const bar = n => origin + (n - 1) * barWidth
  const atBar = n => position.and(page.getByText(`${n - 1}.0.0`, { exact: true })).waitFor()
  const track = name => name === 'Original' ? original : header(name)
  const unmuteOther = header('Other').getByTitle('Unmute', { exact: true })

  async function twoPasses(cueOther = false) {
    const deadline = Date.now() + 4 * barMs + 1500
    let previous = 3
    let wraps = 0
    while (Date.now() < deadline) {
      const [barIndex, beat, sub] = (await position.innerText()).split('.').map(Number)
      const current = barIndex + beat / 4 + sub / 16
      if (!(current >= 3 && current <= 5)) throw Error(`Playback outside bars 4-6: ${current}`)
      if (previous > 4.75 && current < 3.25) {
        wraps++
        if (wraps === 2) return
      }
      // Move the pointer ahead of the downbeat, not after the loop restarts.
      if (cueOther && wraps === 1 && previous < 4.2 && current >= 4.2) {
        await glide(await centre(unmuteOther), 800)
      }
      previous = current
      await wait(30)
    }
    throw Error('Did not observe two live returns from bar 6 to bar 4')
  }

  return {
    crop: { x: 0, y: 0, ...viewport }, targets,
    actions: {
      async import({ speech }) {
        await glide(targets.import, 850)
        await wait(Math.max(850, speech / 2 - 850))
        await importer.click()
        await page.getByTitle('Track already has a clip').waitFor()
        await button('Play').waitFor()
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        await checkLibrary(1)
        await keyBadge.waitFor()
        await tempoBadge.waitFor()
        targets.librarySource = await centre(sourceTile)
        console.log(`Detected: ${await keyBadge.innerText()}, ${await tempoBadge.innerText()}`)
        const title = await page.getByTitle(/click to rename$/).first().getAttribute('title')
        original = page.locator('.pointer-events-auto.absolute').filter({ has: page.getByTitle(title, { exact: true }) })
        await original.getByTitle('Mute', { exact: true }).waitFor()
      },
      async 'library-source'() {
        await glide(targets.librarySource, 1150)
        await sourceTile.evaluate(el => { el.style.outline = '3px solid #5eead4' })
      },
      async analysis({ duration }) {
        for (const badge of [tempoBadge, keyBadge]) {
          const [x, y] = await centre(badge)
          await glide([x, y + 25], 500)
          await wait(Math.max(300, duration / 2 - 550))
        }
      },
      async grid() {
        await sourceTile.evaluate(el => el.style.removeProperty('outline'))
        await glide(targets.grid, 900)
        await grid.selectOption({ label: 'Bar' })
        const bpm = Number(await page.getByLabel('Project BPM', { exact: true }).inputValue())
        if (!(bpm > 0)) throw Error('No project tempo after import')
        barMs = 240000 / bpm
        const zoom = 80
        const percent = page.getByTitle('Double-click to set the zoom level')
        await glide(await centre(percent))
        await percent.dblclick()
        const field = page.getByLabel('Timeline zoom (%)')
        await field.fill(String(zoom))
        await field.press('Enter')
        await page.getByTitle(`Timeline zoom — ${zoom.toFixed(1)} px/s`, { exact: false }).waitFor()
        barWidth = zoom * barMs / 1000
        if (bar(8) >= viewport.width - 20) throw Error('Bar 8 is outside the timeline at 80% zoom')
        targets.barEight = [bar(8) - 80, ruler]
        targets.beatGrid = [bar(3), clip]
        targets.range = [bar(5), ruler]
        console.log(`Project tempo: ${bpm} BPM; bar 8: ${7 * barMs} ms; loop: ${3 * barMs} to ${5 * barMs} ms`)
      },
      async 'beat-grid'({ duration }) {
        await glide([bar(2), ruler], 1000)
        await glide([bar(2), clip + 36], 650)
        await glide([bar(3), clip + 36], Math.max(900, duration - 2700))
        await glide([bar(3), ruler], 650)
      },
      async 'select-clip'({ speech }) {
        await glide([bar(6), clip], 950)
        await page.mouse.click(...pointer)
        await wait(Math.max(400, speech / 2 - 1100))
        await glide([bar(8), ruler], 1100)
        await page.mouse.click(...pointer)
        await atBar(8)
      },
      async split() {
        await wait(950)
        await page.keyboard.press('s')
      },
      async 'intro-range'() {
        // Start inside the ruler, clear of the divider. Bar snapping lands at zero.
        await glide([bar(1) + 30, ruler], 950)
        await page.mouse.down()
        await glide([bar(8), ruler], 1850)
        await page.mouse.up()
        await button('Play Selection').waitFor()
        await atBar(1)
      },
      async preview() {
        await toggle.waitFor()
        await page.keyboard.press('Space')
        await button('Pause').waitFor()
        await button('Play Selection').waitFor({ timeout: 7 * barMs + 5000 })
        await atBar(8)
        await wait(300)
      },
      async menu() {
        await page.keyboard.press('Escape')
        await button('Play').waitFor()
        await glide([bar(3), clip], 900)
        await page.mouse.click(...pointer, { button: 'right' })
        await transform.waitFor()
        await wait(1600)
      },
      async transform() {
        await glide(await centre(transform), 700)
        await separateStems.waitFor()
        const [x, y] = await centre(separateStems)
        targets.menu = [(pointer[0] + x) / 2, (pointer[1] + y) / 2]
        await wait(1600)
      },
      async 'choose-stems'({ duration }) {
        const start = Date.now()
        // Pause on the arrow, then enter the row without opening other flyouts.
        const box = await separateStems.boundingBox()
        const arrow = pointer[0] < box.x ? box.x - 16 : box.x + box.width + 16
        await glide([arrow, pointer[1]], 500)
        await separateStems.hover()
        pointer = await centre(separateStems)
        await wait(Math.max(1300, duration - (Date.now() - start) - 250))
        await separateStems.click()
        await option('Vocals').waitFor()
        await dialog.getByText(/Intel OpenVINO/).waitFor()
      },
      async parts() {
        for (const name of stems) {
          const part = option(name)
          await glide(await centre(part), 500)
          await part.check()
          await wait(320)
        }
      },
      async separate({ speech }) {
        const balanced = dialog.getByRole('radio', { name: 'Balanced' })
        await glide(await centre(balanced))
        await balanced.check()
        for (const name of stems) {
          if (!await option(name).isChecked()) throw Error(`Missing ${name} stem`)
        }
        if (!await balanced.isChecked()) throw Error('Balanced quality not selected')
        await wait(Math.max(900, speech - 1450))
        await click(dialog.getByRole('button', { name: 'Start', exact: true }), 750)
        await progress.waitFor({ timeout: 60000 })
        await progress.getByRole('progressbar').waitFor()
      },
      async progress() {
        await progress.getByText(/Intel OpenVINO/).waitFor()
        const provider = await progress.evaluate(async el => {
          const limit = Date.now() + 600000
          let active
          while (el.isConnected) {
            const badge = el.querySelector('[role="status"]')?.textContent.trim()
            if (!/GPU\s*·\s*Intel OpenVINO/.test(badge)) throw Error(`Unexpected stem provider: ${badge}`)
            if (!badge.includes('Configured for')) active = badge
            if (Date.now() > limit) throw Error('Stem separation timed out')
            await new Promise(done => setTimeout(done, 100))
          }
          return active
        })
        if (!provider) throw Error('Could not confirm the active OpenVINO provider')
        console.log(`Windows ML: ${provider}, Balanced, all four stems`)
        for (const name of stems) await header(name).waitFor()
        await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
        await checkLibrary(5)
      },
      'library-stems': showLibraryStems,
      ...Object.fromEntries(stems.map((name, index) => [name.toLowerCase(), () => highlightStem(index)])),
      async mute({ speech }) {
        await overlay.evaluate(layer => layer.remove())
        await wait(Math.max(0, speech - 4200))
        for (const name of muted) {
          const row = track(name)
          await click(row.getByTitle('Mute', { exact: true }), 700)
          await row.getByTitle('Unmute', { exact: true }).waitFor()
          await wait(450)
        }
        for (const name of ['Original', ...stems]) {
          await track(name).getByTitle(muted.includes(name) ? 'Unmute' : 'Mute', { exact: true }).waitFor()
        }
        await glide([bar(4), ruler], 650)
      },
      async range() {
        await wait(850)
        await page.mouse.down()
        await glide([bar(6), ruler], 1650)
        await page.mouse.up()
        await button('Play Selection').waitFor()
        await atBar(4)
      },
      async loop() {
        await click(toggle, 900)
        await page.getByTitle(/^Loop Selection \(on\)/).waitFor()
        await button('Loop Selection').waitFor()
        await glide([bar(7), clip + 60])
      },
      async play() {
        await page.keyboard.press('Space')
        await button('Pause').waitFor()
        await twoPasses(true)
      },
      async 'add-other'() {
        await unmuteOther.click()
        await header('Other').getByTitle('Mute', { exact: true }).waitFor()
        await twoPasses()
      },
      async 'mute-other'() {
        await header('Other').getByTitle('Mute', { exact: true }).click()
        await unmuteOther.waitFor()
        await twoPasses()
      },
    },
    async finish() {
      await page.keyboard.press('Space')
      await button('Loop Selection').waitFor()
      await button('File').click()
      await page.getByRole('button', { name: /^Save As/ }).click()
      await button('Rhythm').waitFor()
      await checkProject(join(dir, 'Rhythm', 'Rhythm.silverdaw'))
    },
  }
}
