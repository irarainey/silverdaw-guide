# Preferences

Open **Edit ▸ Preferences…** to [choose a GPU for stem separation](#stems),
change the waveform view or set your audio output.

These settings apply across the application. For a setting that belongs to
just one mix, check [Project Properties](/2.1/guide/projects#project-properties)
instead; a project can override some preferences, including its audio output.

Choose a tab on the left, make your changes, then click **Save**.
**Cancel** (or <kbd>Esc</kbd>) discards unsaved settings. It doesn't undo
downloads, model removals or cache clearing.

<GuideVideo video="preferences" />

![The Preferences window with its tabs](/2.1/images/preferences.png)

## General

Under **Theme**, choose **Dark** (the default) for pale text on charcoal
or **Light** for dark text on soft grey. Click **Save** to apply it across
the app. To preview the colours on the [timeline](/2.1/guide/the-window),
switch this guide between light and dark mode. This won't change Silverdaw's
settings.

- **Waveform display** — choose whether clips draw a **Single waveform** (one
  combined waveform per clip) or **Left and right** (separate L / R lanes for
  stereo clips). **Left and right** is the default. Mono clips always show a
  single waveform. Your choice applies everywhere a waveform is drawn: the
  timeline, the [Clip Editor](/2.1/guide/clip-editor), the
  [Scratch Editor](/2.1/guide/scratch-editor), and the
  [Record Audio](/2.1/guide/recording) dialog.
- **Show images on library tiles** — show embedded cover art (or a fallback
  audio icon) on each [Library](/2.1/guide/library) tile. Turn it off for a denser,
  text-only library.
- **Show toast notifications** — pop transient messages (errors, save
  confirmations) in the bottom-right corner. Turn it off for a quieter interface.

## Timeline

How the timeline behaves during playback and editing:

![The Timeline tab with Bar numbers and Elapsed time under Ruler labels](/2.1/images/preferences-timeline.png)

- **Follow playback** — scroll the timeline while playing so the playhead stays
  centred. Turn it off to keep the view still. This can also be toggled from the
  transport bar.
- **Set project tempo from first clip** — by default, a new project takes its
  tempo from the first musical clip with a detected BPM on the timeline.
  If you turn this off, set the **BPM** yourself in the transport bar.
- **Auto-warp clips to project tempo** — once the project tempo is set,
  [Warp](/2.1/guide/clip-editor#matching-tempo-warp) matches music you drop
  onto tracks to that tempo. This also applies to the first clip if you set
  the BPM yourself. It can also match clips already on the timeline when
  you [change the project tempo](/2.1/guide/timeline#changing-the-project-tempo).
  Turn it off to drop clips at their own tempo.
- **Align clips to the beat grid after analysis** — once a clip's tempo has been
  detected, nudge it so its beats line up with the timeline's beat grid, keeping
  splitting and marker placement on the beat. On by default. Clips with no
  detected beats (such as simple samples) are left where you placed them.
- **Ruler labels** — choose **Bar numbers** to follow the beat grid or
  **Elapsed time** to read minutes and seconds from the start. The
  [ruler](/2.1/guide/timeline#reading-the-ruler) changes, but the grid and
  snapping stay the same.
- **Previous / next buttons** — choose where the transport's previous and next
  buttons jump: **Timeline ends** (the project start and end) or **Markers**
  (step through your [timeline markers](/2.1/guide/timeline#markers)).

## Project

Defaults and file handling for projects:

- **Default paths** — the starting **Project folder** for Save, Save As, and
  Open, and the **Clip folder** for adding a track from a file and for Library
  imports.
- **Auto-save projects in the background** — snapshot projects with unsaved
  changes, so
  work can be recovered after a crash. You can set how often it saves (from 5 to
  600 seconds). See
  [Autosave and crash recovery](/2.1/guide/projects#autosave-and-crash-recovery).
- **Clean up project files on remove** — when you remove a stem, sample, or recording from
  the Library, also delete its generated file (and the empty folder it leaves
  behind) from disk. Off by default, so removing an item only unlinks it from the
  project. Your original imported files are never deleted.

::: danger
Deleting generated files with **Clean up project files on remove** cannot be
undone.
:::

## Audio

Where and how Silverdaw plays and records sound:

- **Default project sample rate** — the rate (**44.1 kHz** or **48 kHz**) new
  projects start with. Existing projects keep their own saved rate, which you can
  change in [Project Properties](/2.1/guide/projects#project-properties).
- **Output device** — the device Silverdaw plays through. If you press play and
  hear nothing, check here first. You can also switch device at any time from the
  transport bar without leaving the timeline. Each device has a **Keep awake**
  checkbox — turn it on for a device that sleeps and clips the first beat
  (typically a USB audio device); it is off by default. If your chosen device
  isn't connected when Silverdaw starts — an unplugged USB or Bluetooth device,
  say — Silverdaw quietly switches to another available device (usually your
  system's default) and keeps your choice, so reconnecting the device restores it
  the next time you open Silverdaw. If a device disappears while you're playing,
  Silverdaw moves to another one on the fly so the sound keeps going.
- **Audio output driver** — an optional, advanced choice of the audio system
  Silverdaw uses for the selected output device. Each choice is summarised in a
  few words. The default suits most people.
- **Recording input driver** — which driver
  [Record Audio](/2.1/guide/recording) takes microphones and interfaces from.
  Windows offers the same input through several drivers, so leave this on
  **Automatic — pick the best available** unless your input is missing from the
  list or sounds wrong. The input itself is chosen in the Record Audio dialog,
  not here.

![The Audio tab in Preferences with the output device settings](/2.1/images/preferences-audio.png)

## MIDI

Set up supported [MIDI Controllers](/2.1/guide/midi-controllers):

- **MIDI input devices** — tick a supported controller to enable it, then
  click **Save** to keep the choice. Use
  **Rescan MIDI inputs** after connecting a controller. Devices labelled
  **Not supported yet** cannot be enabled.
- **Play audio while moving the main timeline** — lets compatible platters
  audition audio while moving the playhead. It is off by default.
- **Crossfader direction** — chooses **Left to right** or **Right to left** for
  each enabled controller.
- **Default deck** — **None** starts with both decks enabled. Choose
  **Deck 1 (Left)** or **Deck 2 (Right)** to start with one. A saved deck
  selection takes priority.
- **Main timeline** and **Scratch Editor** have separate
  [locks for on-screen controls](/2.1/guide/midi-controllers#matching-physical-controls-to-silverdaw).
  Both are on by default while a deck is active.
- **Scratch travel** — lower it for finer movements or raise it for longer
  strokes. **Reset** restores **75%**.
- **Headphone cue output** — [listen to the scratch in headphones](/2.1/guide/midi-controllers#cue-a-scratch-in-headphones)
  on a supported controller.

## Effects

Global defaults for the per-clip DJ turntable effects (see
[Brake and Backspin](/2.1/guide/clip-editor#turntable-effects-brake-and-backspin)):

- **Turntable brake** — the **Duration** (**Short**, **Medium**, or **Long**) and
  **Curve** (**Linear**, **Curved**, or **Steep**) of the record-stop slowdown at
  the end of a clip.
- **Turntable backspin** — the **Duration** and **Intensity** (**Gentle**,
  **Medium**, or **Wild**) of the reverse rewind at the end of a clip.

Changing these updates every clip that already uses the effect.

![Effects preferences showing separate controls for the turntable brake and backspin](/2.1/images/preferences-effects.png)

### Scratch

These settings shape the [Scratch Editor](/2.1/guide/scratch-editor):

- **Scratch sound** — choose **Off**, **Medium** (the default) or **High**
  to adjust the vinyl sound while you hold the platter.
- **Scratch crossfader cut** — choose **Z** (the default) or **M** to close
  and reopen the crossfader with the keyboard. This works only when no
  physical deck is selected and the crossfader is unlocked.

## Stems

Under **Stem separation method**, **CPU** is the default. For whole songs,
try the method marked **Recommended**. Click **Install** if needed, select
the method and click **Save**. If Windows ML isn't available, try the
built-in **DirectML** option. [Compare processing times on three PCs](/2.1/guide/stems#how-much-time-can-a-gpu-save).

<GuideVideo video="stems" :start="46" label="Choose a stem separation method" />

- **GPU pace** — leave it at **Full** for speed. **Moderate** or **Gentle**
  gives other apps more time without changing sound quality.
- **Separation models** — [download, locate or remove models](/2.1/guide/stems#manage-separation-models).
  The **Vocal model** and **Rhythm model** take 874 MB together and work
  offline. You need both for **Other**, even on its own.
  Leave **Always use the single alternate four-stem model** unticked to
  use the default models and keep Windows ML available.
- **Cleanup after separation** — [set a strength for each part](/2.1/guide/stems#set-cleanup-for-future-separations).
  Choose **Quality** and **Remove Reverb & Echo** in **Separate Stems** itself.

## Clear saved analysis

To clear saved results for **all** folders, open **Developer** and choose
**Clear Caches…** under **Application caches**. Read **Clear Application
Caches**, then confirm with **Clear Caches**. To check just one file, use
**Reanalyse File** in the [Library](/2.1/guide/library#working-with-library-items)
instead.

![Clear Application Caches showing what will be removed and the Cancel and Clear Caches buttons](/2.1/images/preferences-caches.png)

Clearing stops queued and running [Files analysis](/2.1/guide/files#detect-tempo-and-key-before-importing),
removes shared BPM and key results, and clears the folder index. **Files**
rebuilds the index as you browse. It can also remove unused temporary stems,
tags and artwork from unsaved projects. Your [personal tags and genres](/2.1/guide/files#organise-songs-with-tags),
chosen folders, source audio, projects, autosaves and analysis already
stored on Library items stay intact.

## Getting help with a problem

To check a controller, open [MIDI Monitor](/2.1/guide/midi-controllers#check-what-your-deck-sends)
under **Developer ▸ MIDI diagnostics**. If you need to
report a problem, its **Write diagnostic logs** setting helps collect the
information needed to investigate. Follow
[Feedback & Support](/2.1/guide/feedback#include-diagnostic-logs-for-a-problem)
for the steps, including when to restart Silverdaw.
