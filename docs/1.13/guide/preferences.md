# Preferences

Open **Edit ▸ Preferences…** when you want Silverdaw to work a little more
comfortably for you: choose your audio output, change the waveform view, or
adjust how clips line up.

These settings apply across the application. For a setting that belongs to
just one mix, check [Project Properties](/1.13/guide/projects#project-properties)
instead; a project can override some preferences, including its audio output.

Choose a tab on the left, make your changes, then click **Save**.
**Cancel** (or <kbd>Esc</kbd>) leaves your preferences as they were.

![The Preferences window with its tabs](/1.13/images/preferences.png)

## General

Appearance and notifications:

- **Waveform display** — choose whether clips draw a **Single waveform** (one
  combined waveform per clip) or **Left and right** (separate L / R lanes for
  stereo clips). **Left and right** is the default. Mono clips always show a
  single waveform. Your choice applies everywhere a waveform is drawn: the
  timeline, the [Clip Editor](/1.13/guide/clip-editor), the
  [Scratch Editor](/1.13/guide/scratch-editor), and the
  [Record Audio](/1.13/guide/recording) dialog.
- **Show images on library tiles** — show embedded cover art (or a fallback
  audio icon) on each [Library](/1.13/guide/library) tile. Turn it off for a denser,
  text-only library.
- **Show toast notifications** — pop transient messages (errors, save
  confirmations) in the bottom-right corner. Turn it off for a quieter interface.

## Timeline

How the timeline behaves during playback and editing:

![The Timeline tab with Show time on the ruler above the previous and next button settings](/1.13/images/preferences-timeline.png)

- **Follow playback** — scroll the timeline while playing so the playhead stays
  centred. Turn it off to keep the view still. This can also be toggled from the
  transport bar.
- **Set project tempo from first clip** — when you drop the first clip onto a new
  project, adopt its detected tempo as the project BPM. On by default; turn it off
  to keep the project at its current tempo — you can always set the BPM yourself
  from the transport bar. (This sets the *project's* tempo from a clip; the
  setting below instead stretches each dropped clip to match the project.)
- **Auto-warp clips to project tempo** — when you drag a clip onto a track,
  automatically switch on [Warp](/1.13/guide/clip-editor#matching-tempo-warp) so the
  clip's tempo matches the project. Turn it off to drop clips at their own tempo;
  you can still warp any clip yourself afterwards.
- **Align clips to the beat grid after analysis** — once a clip's tempo has been
  detected, nudge it so its beats line up with the timeline's beat grid, keeping
  splitting and marker placement on the beat. On by default. Clips with no
  detected beats (such as simple samples) are left where you placed them.
- **Show time on the ruler** — tick this to read elapsed time instead of bar
  numbers above the tracks. It changes the labels, not where clips snap.
- **Previous / next buttons** — choose where the transport's previous and next
  buttons jump: **Timeline ends** (the project start and end) or **Markers**
  (step through your [timeline markers](/1.13/guide/timeline#markers)).

## Project

Defaults and file handling for projects:

- **Default paths** — the starting **Project folder** for Save, Save As, and
  Open, and the **Clip folder** for adding a track from a file and for Library
  imports.
- **Auto-save projects in the background** — snapshot projects with unsaved
  changes, so
  work can be recovered after a crash. You can set how often it saves (from 5 to
  600 seconds). See
  [Autosave and crash recovery](/1.13/guide/projects#autosave-and-crash-recovery).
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
  change in [Project Properties](/1.13/guide/projects#project-properties).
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
  [Record Audio](/1.13/guide/recording) takes microphones and interfaces from.
  Windows offers the same input through several drivers, so leave this on
  **Automatic — pick the best available** unless your input is missing from the
  list or sounds wrong. The input itself is chosen in the Record Audio dialog,
  not here.

![The Audio tab in Preferences with the output device settings](/1.13/images/preferences-audio.png)

## MIDI

Set up supported [MIDI Controllers](/1.13/guide/midi-controllers):

- **MIDI input devices** — lists connected MIDI inputs. Tick a device labelled
  **MIDI deck controls** to enable it, then click **Save**. Use
  **Rescan MIDI inputs** after connecting a controller. Devices labelled
  **Not supported yet** cannot be enabled.
- **Play audio while moving the main timeline** — lets compatible platters
  audition audio while moving the playhead. It is off by default.
- **Crossfader direction** — chooses **Left to right** or **Right to left** for
  each enabled controller.
- **Default deck** — chooses **None**, **Deck 1 (Left)**, or **Deck 2 (Right)**.
  This applies only when the controller has no saved **Headphone Cue / PFL**
  setting. A setting made with that control takes priority and is retained for
  the controller.

## Effects

Global defaults for the per-clip DJ turntable effects (see
[Brake and Backspin](/1.13/guide/clip-editor#turntable-effects-brake-and-backspin)):

- **Turntable brake** — the **Duration** (**Short**, **Medium**, or **Long**) and
  **Curve** (**Linear**, **Curved**, or **Steep**) of the record-stop slowdown at
  the end of a clip.
- **Turntable backspin** — the **Duration** and **Intensity** (**Gentle**,
  **Medium**, or **Wild**) of the reverse rewind at the end of a clip.

Changing these updates every clip that already uses the effect.

![Effects preferences showing separate controls for the turntable brake and backspin](/1.13/images/preferences-effects.png)

### Scratch

These settings shape the [Scratch Editor](/1.13/guide/scratch-editor):

- **Scratch realism** — choose **Off**, **Medium**, or **High** for increasingly
  textured held-platter scratching. It affects only the Scratch Editor while the
  platter is held. **Medium** is the default.
- **Scratch crossfader cut** — choose **Z** or **M** as the key that toggles the
  Scratch Editor crossfader closed and open. **Z** is the default.

## Stems

Defaults for [stem separation](/1.13/guide/stems). *Models* are the engines Silverdaw
uses to split a song into its parts:

- **Separation models** — shows whether the high-quality models are installed and
  offers **Download models (~1 GB)** to fetch them. If you already have a copy,
  use the **Locate…** buttons for the **Vocal model** and **Drums and bass model**
  to point Silverdaw at their folders instead of downloading again.
- **Cleanup** — optional per-stem tidying (**Vocal cleanup**, **Drum cleanup**,
  **Bass cleanup**, and **Other cleanup**), each with a **Light**, **Medium**, or
  **Strong** strength.
- **Backup model** — a lower-quality fallback fetched before the first separation
  that needs it — for example, when you select **Other** without selecting all
  four parts. You don't normally download it yourself, but a **Locate…** button
  is available if you already have it.
  Turn on **Always use the backup model** to force it even when the other models
  are installed.
- **Hardware acceleration (experimental)** — **Use GPU acceleration for stem
  separation** to separate faster on a compatible graphics card. Off by default;
  separation runs on the processor otherwise.

The **Quality** setting (Fast, Balanced, or Best) is selected when you run
**Separate Stems**. Silverdaw remembers that choice for the next separation.

## Getting help with a problem

You can leave the **Developer** tab alone during normal use. If you need to
report a problem, its **Write diagnostic logs** setting helps collect the
information needed to investigate. Follow
[Feedback & Support](/1.13/guide/feedback#include-diagnostic-logs-for-a-problem)
for the steps, including when to restart Silverdaw.
