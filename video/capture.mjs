import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { appendFile, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import ff from 'ffmpeg-ffprobe-static'
import { _electron as electron } from 'playwright-core'
import loopback from 'loopback-capture'

async function executable(release) {
  if (process.env.SILVERDAW_EXE) return resolve(process.env.SILVERDAW_EXE)
  const installed = execFileSync('powershell.exe', ['-NoProfile', '-Command', `
    $package = Get-AppxPackage -Name Silverdaw.Silverdaw
    if ($package -and ([version]$package.Version).ToString(3) -eq '${release}') {
      $entry = ($package | Get-AppxPackageManifest).Package.Applications.Application |
        Where-Object Id -eq Silverdaw
      if ($entry) { Join-Path $package.InstallLocation $entry.Executable }
    }
  `], { encoding: 'utf8' }).trim()
  if (installed) return installed
  const folder = resolve('cache', release)
  const binary = join(folder, 'Silverdaw.exe')
  if (!existsSync(binary)) {
    const archive = `Silverdaw-${release}.zip`
    await mkdir(folder, { recursive: true })
    execFileSync('gh', ['release', 'download', release, '-R', 'irarainey/silverdaw',
      '-p', archive, '-D', 'cache', '--clobber'], { stdio: 'inherit' })
    execFileSync('tar', ['-xf', join('cache', archive), '-C', folder])
  }
  return binary
}

async function startCamera(app, dir) {
  const opened = app.waitForEvent('window')
  await app.evaluate(async ({ BrowserWindow, desktopCapturer }, file) => {
    const main = BrowserWindow.getAllWindows()[0]
    const sources = await desktopCapturer.getSources({ types: ['window'], thumbnailSize: { width: 0, height: 0 } })
    const source = sources.find(s => s.id === main.getMediaSourceId())
    if (!source) throw Error('Cannot find the Silverdaw window')
    const camera = new BrowserWindow({
      show: false, webPreferences: { partition: 'video', backgroundThrottling: false },
    })
    camera.webContents.session.setDisplayMediaRequestHandler((request, respond) =>
      respond({ video: source }))
    await camera.loadFile(file)
  }, resolve('recorder.html'))
  const camera = await opened
  await camera.exposeFunction('writeVideo', data => appendFile(join(dir, 'window.webm'), Buffer.from(data, 'base64')))
  const start = await camera.evaluate(() => window.startRecording())
  return { start, stop: () => camera.evaluate(() => window.finishRecording()), close: () => camera.close() }
}

// MediaRecorder's start event can arrive well after the first encoded frame.
// Film a timing mark during pre-roll, outside the footage used in the edit.
async function markClock(page, origin) {
  return page.evaluate(async origin => {
    const mark = document.createElement('div')
    mark.style.cssText = 'position:fixed;top:0;left:0;width:48px;height:48px;background:#00ff00;z-index:2147483647'
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    await frame()
    document.body.append(mark)
    const start = Date.now() - origin
    await new Promise(resolve => setTimeout(resolve, 500))
    await frame()
    mark.remove()
    return [start, Date.now() - origin]
  }, origin)
}

function measureClock(dir, [start, end]) {
  const pixels = execFileSync(ff.ffmpegPath, ['-v', 'error', '-i', join(dir, 'window.webm'),
    '-t', String(end / 1000 + 5), '-vf', 'fps=60,crop=16:16:8:8,scale=1:1',
    '-pix_fmt', 'rgb24', '-f', 'rawvideo', 'pipe:1'])
  const frames = []
  for (let i = 0; i < pixels.length; i += 3) {
    if (pixels[i] < 60 && pixels[i + 1] > 190 && pixels[i + 2] < 60) frames.push(i / 3)
  }
  const on = frames[0] * 1000 / 60 - start
  const off = (frames.at(-1) + 1) * 1000 / 60 - end
  if (!frames.length || Math.abs(on - off) > 80) throw Error('Cannot align the window recording to the audio clock')
  const offset = Math.round((on + off) / 2)
  console.log(`Window clock offset: ${offset} ms`)
  return offset
}

async function exitSilverdaw(app, page) {
  const child = app.process()
  if (child.exitCode !== null || child.signalCode !== null) return
  // app.quit() stops the engine before the renderer can confirm the close.
  // Use Silverdaw's normal exit path and never race it with a second quit.
  const file = page?.getByRole('button', { name: 'File', exact: true })
  if (page && !page.isClosed() && await page.getByRole('menu').first().isVisible()) {
    await page.keyboard.press('Escape')
  }
  if (file && !page.isClosed() && await file.isVisible() && !await page.getByRole('dialog').count()) {
    await file.click()
    await page.getByRole('button', { name: /^Exit\b/ }).click()
  } else {
    // Startup or an interrupted take may have no accessible File menu.
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.close())
  }
  const [code, signal] = child.exitCode !== null || child.signalCode !== null
    ? [child.exitCode, child.signalCode]
    : await once(child, 'exit', { signal: AbortSignal.timeout(30000) })
  if (code !== 0 || signal) throw Error(`Silverdaw exit failed: ${code}, ${signal}`)
}

async function startAudio(app, origin) {
  const main = await app.evaluate(() => process.pid)
  const engine = Number(execFileSync('powershell.exe', ['-NoProfile', '-Command',
    `(Get-CimInstance Win32_Process -Filter "ParentProcessId=${main} AND Name='SilverdawBackend.exe'").ProcessId`]))
  if (!Number.isSafeInteger(engine) || engine <= 0) throw Error('Cannot identify Silverdaw audio engine')
  const capture = new loopback.LoopbackCapture()
  const chunks = []
  let frames = 0
  capture.start(engine, chunk => {
    // WASAPI omits silent packets. Restore gaps against the video clock, but
    // keep adjacent PCM packets sample-continuous despite callback jitter.
    const start = Math.round((Date.now() - origin) * 48) - chunk.length / 4
    if (start - frames > 2400) {
      chunks.push(Buffer.alloc((start - frames) * 4))
      frames = start
    }
    chunks.push(chunk)
    frames += chunk.length / 4
  })
  return { stop: () => capture.stop(), pcm: () => Buffer.concat(chunks) }
}

export async function record(story, prepare, dir) {
  const profile = join(dir, 'profile')
  await mkdir(profile)
  await writeFile(join(profile, 'preferences.json'), JSON.stringify({
    paths: story.director === 'preferences' ? undefined : { defaultProjectDir: dir },
    ui: { theme: 'dark' }, toasts: { enabled: false },
  }))
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  delete env.ELECTRON_RENDERER_URL
  delete env.GEMINI_API_KEY
  delete env.GOOGLE_API_KEY
  const executablePath = await executable(story.release)
  console.log(`Recording with ${executablePath}`)
  const app = await electron.launch({
    executablePath, env, colorScheme: null,
    args: [`--user-data-dir=${profile}`], timeout: 60000,
  })
  let audio, camera, page
  const faults = []
  try {
    const version = await app.evaluate(({ app }) => app.getVersion())
    if (version !== story.release) throw Error(`Expected Silverdaw ${story.release}, found ${version}`)
    page = await app.firstWindow()
    page.setDefaultTimeout(30000)
    page.on('pageerror', error => faults.push(error.message))
    await page.exposeFunction('reportEngineRecovery', () => faults.push('Silverdaw lost its audio engine'))
    await page.getByRole('button', { name: 'New Project' }).waitFor({ timeout: 60000 })
    await app.evaluate(({ BrowserWindow }) => {
      const win = BrowserWindow.getAllWindows()[0]
      win.unmaximize()
      win.setContentSize(1280, 720)
      win.center()
      win.focus()
    })
    await page.evaluate(() => {
      new MutationObserver(() => {
        if (document.getElementById('engine-recovery-title')) window.reportEngineRecovery()
        const modal = document.querySelector('[aria-labelledby="unsaved-title"]')
        const discard = modal && [...modal.querySelectorAll('button')].find(b => b.textContent.trim() === "Don't Save")
        discard?.click()
      }).observe(document.body, { childList: true, subtree: true })
      // Playwright's pointer is not the OS cursor. Highlight its actual events.
      const ring = document.createElement('div')
      ring.style.cssText = `position:fixed;pointer-events:none;z-index:2147483647;
        width:26px;height:26px;border:2px solid #5eead4;border-radius:50%;
        box-shadow:0 0 3px #111;transform:translate(-50%,-50%);left:-100px`
      document.body.append(ring)
      window.addEventListener('pointermove', e => {
        ring.style.left = `${e.clientX}px`
        ring.style.top = `${e.clientY}px`
      }, true)
      window.addEventListener('pointerdown', () => { ring.style.background = '#5eead499' }, true)
      window.addEventListener('pointerup', () => { ring.style.background = 'transparent' }, true)
    })
    const { actions, crop, targets, finish } = await prepare(app, page, dir, story)
    const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
    camera = await startCamera(app, dir)
    if (story.captureAudio !== false) audio = await startAudio(app, camera.start)
    const clock = await markClock(page, camera.start)
    await wait(700)
    const marks = []
    for (const scene of story.scenes.slice(1)) {
      console.log(`Recording: ${scene.action}`)
      const start = Date.now()
      marks.push({ action: scene.action, at: start - camera.start })
      if (scene.action !== 'hold') await actions[scene.action](scene)
      await wait(Math.max(0, start + scene.duration - Date.now()) + (scene.holdMs ?? 0))
      if (faults.length) throw Error(faults.join('\n'))
    }
    if (story.scenes.at(-1).pcm) await wait(650)
    const end = Date.now() - camera.start
    await wait(250)
    await camera.stop()
    await finish?.()
    const pcm = audio ? audio.pcm() : Buffer.alloc(end * 192)
    if (audio && !pcm.some(byte => byte)) throw Error('No Silverdaw audio captured. Check shared-mode output.')
    await writeFile(join(dir, 'engine.pcm'), pcm)
    const videoOffsetMs = measureClock(dir, clock)
    return { version, director: story.director, captureAudio: !!audio, viewport, crop, targets, marks, end, videoOffsetMs }
  } finally {
    try {
      audio?.stop()
    } finally {
      await camera?.close()
      await exitSilverdaw(app, page)
    }
    if (faults.length) throw Error(faults.join('\n'))
  }
}
