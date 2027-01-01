# Silverdaw guide screenshots

The [capture script](capture-screenshots.mjs) uses Playwright to
operate the released Windows app. It regenerates every screenshot referenced
by the current guide in both dark and light themes. Run it directly from the
[repository root](../README.md#media-production) or use the
[capture-guide-screenshots skill](../.github/skills/capture-guide-screenshots/SKILL.md).
No agent is required.

## Set up

Use Windows with an unlocked graphical desktop, Node.js 20 or later, npm,
GitHub CLI (`gh`) and `tar`. Allow space for temporary copies of Silverdaw,
the project and its stems.

```powershell
npm ci
gh release view -R irarainey/silverdaw --json tagName,assets
```

Check that the release tag matches `release` in the capture script, and
that its major and minor numbers match `latestVersion` in
[versions.ts](../docs/.vitepress/versions.ts). When targeting a new release,
check the scenes against that release's UI before updating the pin. Never
regenerate an archived guide.

The default project folder is
`%USERPROFILE%\Silverdaw\Projects\California Mashup`. It needs one
`.silverdaw` file, the stems and accessible original audio. Keep the Vocals
track and its filter automation visible in the saved view. The stem scenes
need Intel OpenVINO installed in Windows ML and both the **Vocal model**
and **Rhythm model** downloaded in Silverdaw. The script doesn't install
providers or models.

## Capture both themes

```powershell
npm run screenshots
```

The default command downloads and extracts the pinned Windows release.
To reuse a matching executable and specify a different location for the
same project, pass the executable and project **folder**:

```powershell
npm run screenshots -- "D:\Tools\Silverdaw\Silverdaw.exe" "D:\Projects\California Mashup"
```

Silverdaw runs fullscreen at the current resolution and scale. Leave the
window and display settings alone until both passes finish. Each pass uses
a fresh profile and a temporary project copy. It analyses a copy of
California Soul, runs a real four-stem separation and discards unsaved
changes. Recording examples use a generated signal, not a microphone.

The default pause is 1,200 ms. To slow the walkthrough for inspection:

```powershell
$env:SILVERDAW_SCREENSHOT_PAUSE_MS = '2500'
npm run screenshots
Remove-Item Env:SILVERDAW_SCREENSHOT_PAUSE_MS
```

The script waits for the UI as well as pausing. If a scene fails, check the
reported theme and scene, fix the cause and rerun. It writes the referenced
PNGs only after both passes have captured all required scenes.

## Add a scene

1. Check the UI labels and actions against the tagged Silverdaw application
   source and its `frontend/e2e` journeys. Add the interaction to the
   [capture script](capture-screenshots.mjs) or the relevant helper in this
   directory: [projects](project-screenshots.mjs), [recording](recording-screenshots.mjs),
   [ruler](ruler-screenshots.mjs) or [stems](stem-screenshots.mjs).
   Wait for the final visible state.
2. Use `capture` for one control or panel, `captureGroup` for related
   controls and their effect, or `captureDialog` for a dialog with a
   36-pixel margin where space allows. Reserve the whole window for the
   overview.
3. Reference the scene **once** on the current guide page, using descriptive,
   theme-neutral alt text. Use the actual series and scene name, for example:

   ```markdown
   ![The export settings for the finished mix](/2.1/images/export-dialog.png)
   ```

4. Run the capture command. The script uses the Markdown references as
   its scene list and rejects duplicate references.

## Review the results

From 2.0 onwards, the Markdown URL points to the dark PNG in
`docs/public/<major.minor>/images/`. The light image has the same filename
in `images/light/`. VitePress selects the matching image automatically.
Shared logos stay in `docs/public/images/`.

Check both images in every pair. Make sure labels are readable, waveforms
have drawn and the expected artwork is visible. Look for private paths,
device names, recent files, notifications and unapproved artwork. Keep
project files and audio out of Git.

```powershell
npm run docs:build
npm run docs:dev
```

Switch themes on the affected pages and check both the inline screenshots
and the enlarged viewer.
