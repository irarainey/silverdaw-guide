# Silverdaw video catalogue and production guide

Produce a tutorial, an overview or a batch of videos from [videos.yaml](videos.yaml).
Each entry records the released Silverdaw app, adds a logo title card, camera
moves and Gemini narration, and exports a 1080p MP4 with English subtitles.
Run the commands below from the [repository root](../README.md#media-production).

For a new video, [set up the recorder](#set-up-once), [write a brief](#describe-a-video-or-a-batch)
and review the storyboard before filming. For an existing video, choose an
[editing command](#change-a-finished-video) to avoid unnecessary recording.

## Video catalogue

| Title | What it covers | Production name |
| --- | --- | --- |
| Getting started | Import audio, set project length, use markers, edit clips, explore effects and export an eight-bar loop at a faster tempo. | `silverdaw-overview` |
| Working with clips | Split and copy a phrase, select across tracks, tour the Clip Editor and give one repeat a different ending. | `working-with-clips` |
| Preferences and project settings | Compare Light and Dark, tour all eight Preferences tabs and set up one mix in Project Properties. | `preferences` |
| Stem separation basics | Set up offline separation, split a whole song, compare the mix and vocal, export four WAVs and reuse a stem in another project. | `stem-separation-basics` |
| Loop the drums and bass | Separate four stems, then audition different combinations over a two-bar loop. | `stem-separate-two-bar-loop` |

After [setup](#set-up-once), use the production name from the table to
review a storyboard and record just that video:

```powershell
$video = 'silverdaw-overview'
npm --prefix video run plan -- $video
npm --prefix video run make -- $video
```

The MP4 and matching `.en.srt` go in `video\out\<production-name>`.
`make` and `render` also save the opening and closing cards there as
`<production-name>.opening.png` and `<production-name>.closing.png` for
YouTube thumbnails. These are full-resolution frames taken after the fade-in
and before the fade-out. A video without a closing card only gets the opening PNG.
To extract them again from existing MP4s without recording or generating speech,
run `npm --prefix video run thumbnails -- $video` or omit `-- $video` for the queue.
See [what the recorder can do](#what-the-recorder-can-do) for the source
files and prerequisites for each director. When adding a production to
[videos.yaml](videos.yaml), add its title, scope and name to this table.

## Set up once

Use Windows 11 x64, PowerShell and Node 20.12+ (Node 24 recommended). Install
the Silverdaw release in the YAML file. A matching installed MSIX is preferred;
otherwise the recorder uses `gh` and `tar` to fetch the matching portable
release. Set `SILVERDAW_EXE` to select a specific matching executable.

```powershell
npm --prefix video ci
if (!(Test-Path video\.env)) { Copy-Item video\.env.example video\.env }
notepad video\.env
```

Put your [Google AI Studio key](https://aistudio.google.com/apikey) after
`GEMINI_API_KEY=` and save. Never send the key in chat or put it in YAML.
The ignored `video\.env` takes precedence over the root `.env`, then the
shell environment. `GOOGLE_API_KEY` is also recognised. Gemini receives
the brief and available gestures for automatic planning, and spoken lines
and delivery instructions for TTS. It does not receive the recordings,
source paths, project or music. Don't put sensitive details in the brief.
Requests count against Google API quotas and may incur charges. See
[Managing Gemini usage](#managing-gemini-usage) before a large batch.

For capture, close other Silverdaw instances. Use an unlocked desktop with
room for a 1408 by 792 window and a working shared-mode audio output.
Playback is audible. Don't interact with the window while it's filming.
Each take uses its own profile and working copy. **Show toast notifications**
is off in that profile before launch, without changing your usual settings.
The recorder captures live
video and the Silverdaw engine, not a microphone or the entire desktop.

## Describe a video or a batch

Keep the `defaults` block in `videos.yaml`. Add more entries alongside the
existing one, or use a separate queue such as `video\batch.yaml`:

```yaml
defaults:
  release: 2.1.0
  voice: Despina
  pacing: natural
  direction: Clear British English at a steady conversational pace.

videos:
  import-and-listen:
    prompt: >-
      Import a track. Show the Library with a gentle zoom, then play five
      seconds without narration. Finish on a wide view of the timeline.
    source:
      file: audio\example.mp3
  compare-track-two:
    prompt: >-
      Start with the second track unmuted. Play three seconds, mute track
      two, then play three more seconds. Keep the track controls visible.
    source:
      project: projects\Example\Example.silverdaw
    voice: Callirrhoe
```

Use exactly one `file` or `project` per entry. Relative paths start beside
the YAML file. Keep project assets together and original referenced audio
accessible. Use plain or single-quoted Windows paths. Choose unique lowercase
names with digits and hyphens, including across queues. Each entry can
override `release`, `voice`, `direction`, `pacing`, `ttsModel`, `plannerModel` and
`director`. Default speech is Gemini Flash TTS with **Despina**.

```powershell
# Review the default queue without filming:
npm --prefix video run plan

# Record the whole queue (or pass several production names after --):
npm --prefix video run make

# Use an alternative YAML file (relative to video or absolute):
npm --prefix video run plan -- --config batch.yaml
npm --prefix video run make -- --config batch.yaml import-and-listen compare-track-two
```

`plan` writes `video\takes\<name>\storyboard.json` without launching Silverdaw.
Check the steps, UI labels, camera targets and narration against the released
app. To keep an exact shot list, copy the reviewed `title` and `scenes` into
the YAML entry. These take precedence over the prompt. Edit them directly,
or remove both to generate a new plan from the brief.

`make` plans, generates speech, times the recording to the spoken lines,
films and edits. It runs one video at a time, in the order you specify or
in YAML order if you omit names. A failed production is reported by name.
The remaining jobs continue and the command exits with a nonzero status.
Rerun just the failed names to avoid recording successful jobs again.

### Direct a video by prompt

Use the [creation skill](../.github/skills/create-silverdaw-video/SKILL.md)
to translate a brief into YAML, or the
[editing skill](../.github/skills/edit-silverdaw-video/SKILL.md) to revise a
production. Include the starting state, what viewers should learn, what to
focus on and when the music should play without speech. For example:

```text
/create-silverdaw-video Plan an overview called project-tour using projects\Example\Example.silverdaw. Start wide, pan to the Library, then play five seconds without narration. Stop after the storyboard.

/edit-silverdaw-video In project-tour, ease into the Library over 800 ms at 1.15x. Keep the timeline visible. Return to the wide view before playback.
```

### What the recorder can do

- `tour` (default) opens a project or starts with one empty track. Available
  actions: `import` (first and once for files only), `add-track`, `library`,
  `track-fx`, `project-fx`, `mute`, `unmute`, `solo`, `unsolo`, `listen` and
  `hold`. Track switches use `track: 2` for the second visible row. Match
  its starting state. `listen` plays from the current position, then pauses.
  Targets: `wide`, `timeline`, `tracks`, `transport`, `panel`, `library`,
  `track-fx` and `project-fx`.
- `overview` films `silverdaw-overview` using the local stereo
  `video\audio\Love Got Lost in the Sun (44.1 kHz).mp3`. This is a separate
  44.1 kHz copy with the original tags and cover art, not the 48 kHz
  source used by `loop`. The recorder does not convert it. The example
  cuts from bar 3 to the start of bar 5, names the second track **New Loop**
  and pastes at bar 1. It names the clip **Funky Loop**, changes its colour,
  duplicates it three times and plays it solo. It shows the **WARP** badge
  and replays the same eight bars at 120 BPM before exporting `New Loop.wav`
  under `First Mix\export` inside the raw take. The recorder checks that the
  marker and all four clips stay on their bars after the tempo change.
- `clips` films `working-with-clips` with the same 44.1 kHz MP3 as `overview`.
  It imports via the empty track, splits at bars 2 and 4 and pastes at bar 1.
  It splits the middle clip on Master again at bar 3 so it no longer matches
  the saved phrase. After cancelling the Clip Editor draft, the recorder
  toggles **Reverse** on and off in the clip's **Effects** submenu. It links
  and duplicates the phrase, applies **Brake** to both copies and unlinks the
  first to switch off **Brake** in the same submenu. It plays the pair solo
  and checks the join and saved arrangement in
  the raw take's `Clip Study` folder.
- `preferences` uses the same 44.1 kHz MP3 as `clips`. Connect the Pioneer
  DDJ-RB with its ASIO driver, select the iFi USB speakers as the Windows
  output and have Intel OpenVINO and both standard stem models installed.
  The director imports the example before filming, then scrolls the panels
  and checks the final control on each. It uses the natural pauses in the
  narration to time the gestures, without a music demonstration.
  Only this take shows device names. Check the boxed Project, Clip and
  Log folder paths for `username` in the footage. The recorder discards
  the device and diagnostic drafts, cancels cache clearing and closes
  **Project Properties** with **Cancel**.
- `stems` films `stem-separation-basics` with the same 44.1 kHz MP3 as
  `overview`. Install Intel OpenVINO in Windows ML and both default separation
  models first. Import via the empty track's music note, not a Library drop.
  The recorder names the track **Master** and checks the detected beat
  alignment in the saved project. It shows CPU and DirectML before choosing
  Intel OpenVINO at Full pace. It demonstrates cleanup but leaves it off,
  separates the entire clip at Balanced quality and shortens the wait in
  the edit. It highlights each Library stem with the same boxes as `loop`,
  clears them for the naming and badge close-ups, then compares bars 11–13
  of the original and the solo vocal.
  The take checks the stem names, source links, placement and four WAVs
  under `Song Stems\export`, then imports the saved vocal into a new project.
- `loop` runs the specific sequence in `stem-separate-two-bar-loop`. Put
  `Love Got Lost in the Sun (48 kHz).mp3` in `video\audio`. Install Intel OpenVINO
  in Windows ML and both Silverdaw stem models first. The take checks the
  visible Library, 80% timeline zoom, split and preview up to bar 8, Balanced
  four-stem GPU separation and six passes between bars 4 and 6.
  `library-source` and `analysis` show the actual song, key and tempo in
  the Library. `beat-grid` follows the bar lines on the timeline. When
  changing the song, check the detected values against the narration and
  choose sections that work for that recording.
  `menu`, `transform` and `choose-stems` give each menu step its own
  narration and reading time. `separate` starts the job and `progress`
  shows the real wait. Leave `maxMs` off both to show the full process.
  `library-stems` frames the results. `vocals`, `drums`, `bass` and `other` each highlight the matching
  Library tile for its spoken explanation. The saved project is under
  the raw take's `Rhythm` folder.

The planner can only use gestures supported by the chosen director. For
other workflows, the skills can extend the automation, verify the UI and
update YAML. Register new directors in `production.mjs` with a `director`
description and
`prepare(app, page, dir, story)` returning `crop`, `targets`, `actions`
and optional `finish`. Use the released app and observable results; never
execute model-generated code or simulate unsupported interactions.

### Precise shot direction

For a fixed storyboard, start with a narrated `title` for the logo card.
The opening shows the title and **www.silverdaw.com**. `closing` in the
queue defaults supplies the final spoken line and English caption for the
guide and YouTube card. It uses the next cue number after the last scene.
The cards are added during `render`, so changing them needs no new footage.
Each subsequent scene has one `action` and `caption`. For example, inside
a file-based entry:

```yaml
title: Import a track
scenes:
  - action: title
    caption: Let's hear a track in Silverdaw.
  - action: import
    caption: Import the audio file onto the empty track.
    focus: timeline
    zoom: 1.12
    panMs: 800
  - action: listen
    caption: '[Track plays]'
    duration: 5000
```

`zoom` is 1 (wide) to 3. `panMs` eases to the new target; 0 cuts.
`label` adds a visual cue. `hold` keeps the shot without another gesture.
`leadMs` lets the action start before the narration. On `title`, it adds to
the opening 350 ms pause before the first words. `holdMs` adds a pause
after a scene. `maxMs` removes idle processing time, not music. `spoken`
replaces the text read aloud. `pronunciation` gives Gemini a delivery hint
for just that line without changing the caption. `speechMs` reserves time for speech; omit it to
time the shot to the actual reading.
Keep the same model, voice and accent direction for a narrator throughout a
video. A scene-level `ttsModel` override can change the accent even with the
same voice name. If quota runs out, resume with the original model.
Listening scenes instead require a bracketed caption and `duration` in ms.

### Narration and music

With `pacing: natural` (the default), Despina reads without a time target.
For individual requests the editor shortens long pauses within a line and
gives some of that time to the final phrase. With `ttsBatchChars` enabled it
preserves the original pauses and quiet word endings instead. It never
speeds up a line to fit a slot. On an existing cut, each
spoken cue can move by up to a second to fit the reading. The editor updates
the SRT accordingly and keeps music boundaries fixed.

Set `speechRate` on a video to change just the narration speed without
changing pitch. `1` is normal and `1.04` is 4% faster. This adjustment
runs locally on the recorded voice, so changing it reuses cached readings.

For a local pronunciation repair, the loop example's `splice` copies a
syllable from an earlier `fromCue` into a later line. Times are measured
in milliseconds after trimming, before pause and speed changes. This only
applies to the specified voice in natural mode, not `--files`. Remove or
remeasure it if you change either recording or reorder the cues.

Use `pacing: fixed` when exact SRT timings or fixed `speechMs` limits are
essential. Only this mode asks for a timed reading and allows up to 12%
pitch-preserving acceleration. If speech won't fit, shorten the line or
record a longer take.

The mix aims for about -19 LUFS for centred narration and -17 LUFS for
stereo playback, subject to peak headroom. One gain adjustment covers the
entire music demonstration so changes between stems stay audible.
Set `musicVolume` on a video to lower playback after levelling. For example,
`0.9` reduces the music amplitude by 10% without changing narration (default
`1`). Use `render` to remix from the take. `narrate` keeps the existing
music level.

The recorder measures the window's delay against the audio clock with a
brief green mark before the first shot. The mark is cut from the export.
Check the playhead against distinct beats at the start and end of playback,
including loop restarts. If the audio device adds a consistent delay, set
`audioAdvanceMs` on the video and run `render` again. A positive value
moves only the app sound earlier; a negative value moves it later (default
0, range -250 to 250 ms). The loop example uses 50 ms for the recording
device used here. Recheck it when recording on another machine.

## Change a finished video

Choose the command by what needs to change. `make`, `render` and `narrate`
write to the production's existing output paths. Save a local copy of any
cut you want to keep before replacing it.

| Command | Use it for | Required input |
| --- | --- | --- |
| `voice` | Audition a reading or export a timed script without replacing the cut | English SRT; MP4 for auditions |
| `narrate` | Replace narration using the YAML voice and the SRT script | MP4 and English SRT |
| `render` | Revise framing, labels or speech that fits the recorded actions | YAML and latest raw take |
| `make` | Change source, release, actions, listening time or available camera targets | YAML, source and live app |

```powershell
# Replace the voice without changing the picture:
npm --prefix video run narrate -- stem-separate-two-bar-loop

# Re-edit the latest raw take using YAML framing, captions and narration:
npm --prefix video run render -- stem-separate-two-bar-loop

# Audition a line or a separate full cut without replacing the approved pair:
npm --prefix video run voice -- stem-separate-two-bar-loop gemini Despina --sample
npm --prefix video run voice -- stem-separate-two-bar-loop gemini Callirrhoe
```

`narrate` and `voice` use the existing SRT, not the storyboard. Only use
these on cuts where bracketed cues contain **all** the app audio.

For another provider, `npm --prefix video run voice -- <name> script` exports
a timed cue sheet. Put one WAV per spoken SRT number in
`video\audio\<name>\<provider>` and run
`npm --prefix video run voice -- <name> files <provider>`.

To reuse approved local recordings instead of requesting new speech, add
`--files <provider>` to `make`, `render` or `narrate`. Match each WAV to
the current spoken cue before reusing it. For example, with matching
recordings in `video\audio\stem-separate-two-bar-loop\approved`:

```powershell
npm --prefix video run render -- stem-separate-two-bar-loop --files approved
```

## Managing Gemini usage

For natural pacing with Gemini 3.8 Flash TTS, set `ttsBatchChars: 950` on a
production to read several uncached cues in one request. This saves requests
when the daily request limit matters more than tokens. It does not reduce
the amount of speech billed. The limit counts characters including pause
tags, not tokens. Use `0` (default) for individual requests.

The editor splits the WAV locally at pauses, then caches individual readings
for later edits. Listening cues, custom pronunciations and model overrides
break a batch. Check each boundary against the subtitles, especially short
lines and acronyms. If the pauses can't be matched, the editor stops with
the cached WAV path. Cut that reading locally rather than requesting it again.

Fixed pacing uses one request per uncached cue. Voice samples and faster
readings also use quota. `allowRetakes` defaults to `false`: if a line is
too long, the edit stops rather than paying for another reading. Set
`allowRetakes: true` on a video only when you want to permit one additional
reading per overlong line in fixed mode. Changing the voice, direction,
pacing or script can require new requests. Bracketed listening cues use
none. An automatic
storyboard uses a separate text request unless the plan is cached. A fixed
storyboard skips that request.

For HTTP 429, check the model's [active limits in AI Studio](https://aistudio.google.com/rate-limit).
Limits apply per Google project, not per key. The scripts retry short rate
limits up to twice. If the daily allowance is exhausted, wait for the
[midnight Pacific reset](https://ai.google.dev/gemini-api/docs/rate-limits)
before resuming. A zero allowance may require a change to project access
or billing. Keep `video\cache\gemini` and rerun the same command for the
affected video to reuse completed lines. Use `narrate` rather than `make`
if you are only replacing the voice on a finished cut.

## Review and publish

Spoken captions are **not burned into the MP4**. The title card, keyboard
shortcuts and visual highlights are part of the picture. Keep the matching
SRT for future voice edits and for viewers to switch captions on or off.

1. Play `video\out\<name>\<name>.mp4` at normal speed with
   `video\out\<name>\<name>.en.srt` loaded. Check the title, pointer,
   framing and UI labels. Listen for pronunciation, speech timing and
   uninterrupted music during each listening break.
2. Check for private paths, device names and notifications. Confirm that
   the music, artwork and other material are cleared for publication.
3. After approval, upload the MP4 to YouTube and add the SRT as English
   subtitles **with timing**. Review the captions in the player. Neither
   the production commands nor the guide deployment upload videos.

### Link a published tutorial from the guide

Check the public watch URL, chapter times and embedding permission on
[the Silverdaw channel](https://www.youtube.com/@silverdaw_app). Add the
video ID and a short title under a stable key in
[`docs/.vitepress/videos.ts`](../docs/.vitepress/videos.ts). Keep draft
productions in the queue, not in this public catalogue.

Add a short introduction and a full-video link to the current series'
`guide/videos.md`. Place chapter links beside relevant steps in that same
guide. Use the published chapter start in seconds, not the raw take time:

```md
<GuideVideo video="clips" />

<GuideVideo video="clips" :start="518" label="Link clips and edit them together" />
```

Keep existing keys stable for archived guides. Give a replacement video
with different chapters its own key. Run `npm run docs:build` from the root
and check both the YouTube link and **Show video** at the intended chapter.

Keep `video\takes\<name>\latest.json` and the raw directory it references
for future edits. The `audio`, `projects`, `out`, `takes` and `cache`
directories under `video`, `.env` and generated media are ignored by Git.
Never force-add them.
