import { setTimeout as wait } from 'node:timers/promises'
import { prepareSong } from './overview.mjs'

export const director = {
  sources: ['file'],
  preload: true,
  sequence: [
    'workspace', 'general', 'theme', 'wave', 'images', 'toasts', 'light', 'compare', 'tiles',
    'restore', 'dark', 'timeline', 'tempo', 'warp', 'align', 'ruler', 'jumps', 'elapsed', 'folders', 'paths',
    'autosave', 'cleanup', 'audio', 'rates', 'output', 'awake', 'rescan', 'drivers', 'backend', 'recording',
    'midi', 'right-deck', 'scrub', 'locks', 'travel', 'direction', 'cue', 'inputs', 'brake', 'curve', 'spin',
    'intensity', 'texture', 'cut', 'key', 'stems', 'gpu', 'pace', 'models', 'locate', 'alternate', 'vocals', 'strength',
    'bass', 'developer', 'logs', 'tools', 'caches', 'warning', 'bars', 'properties', 'bpm', 'duration', 'rate',
    'lead', 'device', 'inherit', 'cancel',
  ],
  listening: [],
  targets: ['clip', 'source', 'dialog'],
  instructions: `Use the full sequence. Begin on the populated workspace without introducing or playing the song.
    Show Dark, then Light with one waveform and no artwork, restore Dark. Tour every Preferences tab in order.
    Show elapsed time, selected speakers and controller line drivers. Choose Deck 2 (Right) on the
    connected DDJ-RB and demonstrate headphone routing.
    Show the experimental keyboard cut key for the unlocked virtual fader with no physical deck selected.
    Demonstrate scratch travel, effects, GPU pace, cleanup and diagnostics without committing those drafts.
    Restore bar numbers, then demonstrate Project Properties, including a draft lead-in and output override.
    Close Project Properties with Cancel without applying any changes.`,
}

export async function prepare(app, page, dir, story) {
  const {
    viewport, targets, button, title, dialog, tile, bpm, ruler, row, origin,
    centre, move, point, click, openDialog,
  } = await prepareSong(app, page, dir, story, 'Preference Study')
  await button('Add Track').click()
  const panel = dialog.getByRole('tabpanel')
  const role = (type, name) => dialog.getByRole(type, { name, exact: true })
  const radio = name => role('radio', name)
  const check = name => role('checkbox', name)
  const action = name => role('button', name)
  const combo = name => role('combobox', name)
  const spin = name => role('spinbutton', name)
  const speakers = 'Speakers (iFi USB Audio SE UAC1)'
  const device = combo(/^Audio output device/)
  const travel = role('slider', 'Scratch travel for DDJ-RB')
  const confirmation = page.getByRole('heading', { name: 'Clear Application Caches' })
  const preference = () => openDialog('Edit', /^Preferences/)
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const dark = await background()
  await click(title('Import audio file...'))
  await title('Track already has a clip').waitFor()
  await tile.getByTitle('Detected key').waitFor({ timeout: 120000 })
  await page.getByText('Processing audio', { exact: true }).waitFor({ state: 'hidden', timeout: 120000 })
  await button('Play').waitFor()
  targets.source = await centre(tile)
  const barWidth = 24000 / Number(await bpm.inputValue())
  targets.clip = [origin + barWidth * 1.7, row(0)]
  await move([origin + barWidth, row(0) + 100])

  // Schedule against the reading, not the end of the previous mouse move.
  function cue({ speech, leadMs = 0 }) {
    const start = Date.now() + leadMs + 150
    return fraction => wait(Math.max(0, start + speech * fraction - Date.now()))
  }

  async function tab(name) {
    const choice = role('tab', name)
    await click(choice)
    if (await choice.getAttribute('aria-selected') !== 'true') throw Error(`Could not open ${name}`)
    await panel.evaluate(el => { el.scrollTop = 0 })
    await wait(450)
  }

  // Scroll the real panel, not the page. Keep the entire row inside the shot,
  // including the explanation after the last control on each tab.
  async function show(loc, bottom = false) {
    await loc.waitFor()
    const scrolling = await loc.evaluate((el, end) => {
      const pane = el.closest('[role="tabpanel"], .dialog-body')
      if (!pane) return
      const row = el.closest('label') ?? el
      const r = row.getBoundingClientRect()
      const p = pane.getBoundingClientRect()
      if (end && pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2) {
        pane.scrollTo({ top: pane.scrollHeight, behavior: 'smooth' })
      } else if (!end && (r.bottom > p.bottom - 20 || r.top < p.top + 12)) {
        pane.scrollBy({ top: r.top - p.top - p.height * 0.3, behavior: 'smooth' })
      } else return false
      return true
    }, bottom)
    if (scrolling) await wait(800)
    const visible = await loc.evaluate((el, end) => {
      const pane = el.closest('[role="tabpanel"], .dialog-body')
      const r = el.getBoundingClientRect()
      const p = pane?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }
      return r.top >= p.top && r.bottom <= p.bottom &&
        (!end || (pane && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2))
    }, bottom)
    if (!visible) throw Error(`Control outside the visible panel: ${loc}`)
    await point(loc)
  }
  async function choose(loc, checked = true) {
    await show(loc)
    await loc.setChecked(checked)
    if (await loc.isChecked() !== checked) throw Error(`Option was not applied: ${loc}`)
  }
  async function close(name) {
    await click(action(name))
    await dialog.waitFor({ state: 'hidden' })
    await wait(500)
  }
  async function select(field, label) {
    await show(field)
    await field.selectOption({ label })
    if (await field.locator('option:checked').innerText() !== label) throw Error(`Expected ${label}`)
  }
  async function paths(fields, count) {
    const safe = await fields.evaluateAll(els => els.every(el => {
      const value = el.value ?? el.textContent
      return /^[A-Z]:\\Users\\username\\/i.test(value) && (!el.title || el.title === value) &&
        getComputedStyle(el).filter === 'none' && el.scrollWidth <= el.clientWidth + 1
    }))
    if (!safe || await fields.count() !== count) throw Error('Check anonymised folder display')
  }

  return {
    crop: { x: 0, y: 0, ...viewport }, targets,
    actions: {
      async workspace(scene) {
        await cue(scene)(0.8)
        await point(button('Edit'))
      },
      async general() {
        await preference()
        await radio(/^Dark/).waitFor()
      },
      async theme(scene) {
        const at = cue(scene)
        await show(radio(/^Dark/))
        await at(0.72)
        await choose(radio(/^Light/))
      },
      async wave(scene) {
        const at = cue(scene)
        await show(radio(/^Left and right/))
        await at(0.44)
        await choose(radio(/^Single waveform/))
      },
      async images(scene) {
        await cue(scene)(0.32)
        await choose(check(/^Show images/), false)
      },
      toasts: () => show(check(/^Show toast/), true),
      async light() {
        await close('Save')
        if (await background() === dark) throw Error('Light theme did not apply')
      },
      compare: () => move(targets.clip),
      tiles: () => point(tile),
      async restore(scene) {
        const at = cue(scene)
        await preference()
        await choose(check(/^Show images/))
        await at(0.24)
        await choose(radio(/^Left and right/))
        await at(0.48)
        await choose(radio(/^Dark/))
      },
      async dark() {
        await close('Save')
        if (await background() !== dark) throw Error('Dark theme did not apply')
        await move(targets.clip)
      },
      async timeline() {
        await preference()
        await tab('Timeline')
        await show(check(/^Follow playback/))
      },
      tempo: () => show(check(/^Set project tempo/)),
      warp: () => show(check(/^Auto-warp/)),
      align: () => show(check(/^Align clips/)),
      ruler: () => choose(radio(/^Elapsed time/)),
      async jumps(scene) {
        const at = cue(scene)
        await show(radio(/^Markers/))
        await at(0.49)
        await show(radio(/^Timeline ends/), true)
      },
      async elapsed() {
        await close('Save')
        await move([origin + barWidth, ruler])
        await move([origin + 3 * barWidth, ruler], 2000)
      },
      async folders(scene) {
        const at = cue(scene)
        await preference()
        await tab('Project')
        const boxes = panel.locator('code[title]')
        await paths(boxes, 2)
        await at(0.48)
        await show(boxes.first())
      },
      async paths(scene) {
        const at = cue(scene)
        await show(panel.locator('code[title]').last())
        await at(0.46)
        await show(action(/^Change/).last())
      },
      async autosave(scene) {
        const at = cue(scene)
        await show(check(/^Auto-save/))
        await at(0.48)
        await show(spin('Save every'))
      },
      cleanup: () => show(check(/^Clean up project/), true),
      audio: () => tab('Audio'),
      async rates(scene) {
        const at = cue(scene)
        await show(radio(/^44\.1 kHz/))
        await at(0.4)
        await show(radio(/^48 kHz/))
      },
      async output() {
        await show(radio(speakers))
        if (!await radio(speakers).isChecked()) throw Error('Expected the USB speakers to be selected')
      },
      awake: () => show(panel.locator('.radio-row').filter({ hasText: speakers }).getByRole('checkbox')),
      rescan: () => show(action('Rescan output devices')),
      async drivers(scene) {
        const at = cue(scene)
        await choose(radio('Line (PIONEER DJ DDJ-RB)'))
        const expand = action(/Audio output driver/)
        await at(0.43)
        await show(expand)
        await expand.click()
        await role('radiogroup', 'Audio output driver').waitFor()
      },
      async backend(scene) {
        const at = cue(scene)
        await show(radio(/^Windows Audio —/))
        await at(0.6)
        await show(radio(/Exclusive Mode/))
      },
      recording: () => show(combo('Recording input driver'), true),
      async midi(scene) {
        const at = cue(scene)
        await close('Cancel')
        await preference()
        await tab('MIDI')
        await panel.getByText('Connected', { exact: true }).waitFor()
        await at(0.53)
        await choose(check(/^DDJ-RB/))
      },
      async 'right-deck'(scene) {
        const at = cue(scene)
        await show(radio('None'))
        await at(0.58)
        await choose(radio('Deck 2 (Right)'))
      },
      scrub: () => choose(check(/^Play audio while moving/)),
      async locks(scene) {
        const at = cue(scene)
        await show(check(/^Lock mapped/))
        await at(0.74)
        await show(check(/^Lock the on-screen/))
      },
      async travel(scene) {
        const at = cue(scene)
        await show(travel)
        await at(0.51)
        for (let i = 0; i < 20; i++) {
          await travel.press('ArrowLeft')
          await wait(55)
        }
        if (Number(await travel.inputValue()) >= 75) throw Error('Scratch travel did not decrease')
      },
      async direction(scene) {
        const at = cue(scene)
        await click(action(/^Reset scratch travel/))
        if (await travel.inputValue() !== '75') throw Error('Unexpected scratch travel reset')
        await at(0.43)
        await choose(radio('Right to left'))
      },
      cue: () => select(combo(/^Headphone cue output/), 'DDJ-RB ASIO — ASIO'),
      inputs: () => show(action('Rescan MIDI inputs'), true),
      async brake(scene) {
        const at = cue(scene)
        await tab('Effects')
        await at(0.6)
        await choose(role('radiogroup', 'Turntable brake duration').getByRole('radio', { name: /^Long/ }))
      },
      async curve(scene) {
        const at = cue(scene)
        await show(radio(/^Linear/))
        await at(0.29)
        await show(radio(/^Curved/))
        await at(0.62)
        await choose(radio(/^Steep/))
      },
      async spin(scene) {
        const at = cue(scene)
        await show(role('radiogroup', 'Turntable backspin duration'))
        await at(0.65)
        await show(role('radiogroup', 'Turntable backspin intensity'))
      },
      async intensity(scene) {
        const at = cue(scene)
        await show(radio(/^Gentle/))
        await at(0.25)
        await choose(radio(/^Wild/))
      },
      async texture(scene) {
        const at = cue(scene)
        await show(role('radiogroup', 'Scratch sound'))
        await at(0.59)
        await choose(radio(/^High/))
        await at(0.76)
        await show(radio(/^Off/))
      },
      cut: () => show(role('radiogroup', 'Scratch crossfader cut'), true),
      async key(scene) {
        const at = cue(scene)
        await at(0.4)
        await show(radio(/^Z —/))
        await at(0.49)
        await choose(radio(/^M —/))
      },
      stems: () => tab('Stems'),
      gpu: () => choose(radio('Intel OpenVINO')),
      async pace(scene) {
        const at = cue(scene)
        const slider = role('slider', 'GPU pace')
        await show(slider)
        await at(0.37)
        await slider.press('ArrowLeft')
        await panel.getByText('Moderate', { exact: true }).first().waitFor()
      },
      async models(scene) {
        const at = cue(scene)
        await show(role('group', 'Vocal model'))
        await at(0.37)
        await show(role('group', 'Rhythm model'))
      },
      async locate(scene) {
        const at = cue(scene)
        const model = role('group', 'Rhythm model')
        await at(0.17)
        await show(model.getByRole('button', { name: /^Locate/ }))
        await at(0.55)
        await show(model.getByRole('button', { name: /^Remove/ }))
      },
      alternate: () => show(check(/^Always use the single/)),
      vocals: () => choose(check('Vocals')),
      async strength(scene) {
        const at = cue(scene)
        await choose(radio(/^Strong/))
        await at(0.5)
        await show(check('Drums'))
      },
      async bass(scene) {
        const at = cue(scene)
        await show(check('Bass'))
        await at(0.44)
        await show(check('Other'), true)
      },
      async developer() {
        await tab('Developer')
        await choose(check(/^Write diagnostic/))
      },
      async logs() {
        await paths(role('textbox', 'Log folder'), 1)
        await show(action(/^Browse/))
      },
      async tools(scene) {
        const at = cue(scene)
        await show(check(/^Show Developer Tools/))
        await at(0.46)
        await show(action(/^Open MIDI Monitor/))
      },
      async caches() {
        const clear = action(/^Clear Caches/)
        await show(clear, true)
        await clear.click()
        await confirmation.waitFor()
      },
      async warning(scene) {
        await cue(scene)(0.78)
        await page.keyboard.press('Escape')
        await confirmation.waitFor({ state: 'hidden' })
        await panel.waitFor()
      },
      async bars(scene) {
        const at = cue(scene)
        await close('Cancel')
        await at(0.37)
        await preference()
        await tab('Timeline')
        if (!await radio(/^Elapsed time/).isChecked()) throw Error('Expected an elapsed-time ruler')
        await choose(radio(/^Bar numbers/))
        await close('Save')
      },
      async properties(scene) {
        const at = cue(scene)
        await openDialog('File', /^Project Properties/)
        const name = role('textbox', 'Project name')
        await at(0.62)
        await click(name)
        await name.selectText()
        await name.pressSequentially('Sun Mix', { delay: 150 })
        if (await name.inputValue() !== 'Sun Mix') throw Error('Project name not entered')
      },
      bpm: () => show(spin(/^Tempo/)),
      duration: () => show(role('textbox', /^Project duration/)),
      rate: () => show(combo(/^Sample rate/)),
      async lead(scene) {
        const at = cue(scene)
        const first = spin(/^Bar counter start/)
        await click(first)
        await at(0.53)
        await first.fill('0')
        if (await first.inputValue() !== '0') throw Error('Expected a lead-in bar')
      },
      async device() {
        await select(device, speakers)
        const driver = combo('Audio output driver')
        await show(driver, true)
        if (!await driver.isEnabled()) throw Error('Missing project output drivers')
      },
      inherit: () => select(device, 'Use Application Settings'),
      async cancel() {
        await click(dialog.getByRole('button', { name: 'Cancel', exact: true }), 950)
        await dialog.waitFor({ state: 'hidden' })
        await page.getByRole('button', { name: /Untitled$/ }).waitFor()
        await move([origin + barWidth, row(0) + 100])
      },
    },
  }
}
