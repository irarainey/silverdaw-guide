# The Silverdaw Window

Most of your time in Silverdaw is spent in three places: the timeline, where
you arrange audio; the track headers, where you balance it; and the bottom panel,
where you find your material and effects. Here's how to find what you need.

![The Silverdaw window showing the transport, timeline, track headers, and Library](/2.1/images/window-overview.png)

To change the workspace colours, open **Edit ▸ Preferences… ▸ General**,
choose **Light** or **Dark** under **Theme** and click **Save**.

<GuideVideo video="preferences" :start="15" label="Compare themes and waveform layouts" />

![The transport, track headers and timeline showing the vocal waveform and filter automation](/2.1/images/window-theme.png)

## The menu bar

Along the top you'll find the main menus:

- **File** — create, open, and save projects; set project properties; import
  audio to the Library or assets from another project; record audio; add a track;
  and export your finished mix or individual tracks.
- **Edit** — undo and redo; cut, copy, and paste; split, duplicate, and delete
  clips; trim the project to the last clip; clear all markers; and open
  **Preferences…**.
- **View** — zoom the timeline in and out, jump to zoom presets, show or hide the
  Library / FX panel, and toggle full screen.
- **Help** — open **Documentation**, **YouTube Tutorials** or **Keyboard
  Shortcuts**, choose **Submit Feedback** or check the version in
  **About Silverdaw**.
  [Send Diagnostic Logs…](/2.1/guide/feedback#include-diagnostic-logs-for-a-problem)
  appears when diagnostic logging is on.

The **Submit Feedback** item opens Silverdaw's feedback site (powered by
**Featurebase**) in your browser, where you can suggest features, vote on ideas,
and report problems.

## The transport

The transport controls handle playback. You can start and stop with the play
button or the **space bar**, and skip through your project with the previous and
next buttons. By default those buttons step through your
[markers](/2.1/guide/timeline#markers); you can set them to jump to the start
and end of the project in [Preferences… ▸ Timeline](/2.1/guide/preferences#timeline).
Turn on **Follow playback** when you want the view to travel with the music.
Turn it off when you want to keep a section in sight while you listen.

A **record** button opens the [Record Audio](/2.1/guide/recording) dialog, where
you can capture a vocal, an instrument, or a line input over your arrangement.

When you have a [timeline range](/2.1/guide/timeline#playing-a-timeline-range),
the play button becomes **Play Selection**. The **Loop Selection** button beside
the transport repeats that range until you turn it off or clear the range.

The timing display shows your position in the project and the project's **BPM**,
which you can change at any time — your arrangement is retimed to stay in time.
See [Changing the project tempo](/2.1/guide/timeline#changing-the-project-tempo).
It also includes a **Metronome** click you can switch on to hear a tick in time
with the project tempo. See
[the metronome](/2.1/guide/timeline#the-metronome) for more.

## The timeline

The timeline is the large central area where you arrange your music. Audio
appears here as **clips** laid out on horizontal **tracks**, measured against a
bar-and-beat grid running left to right. The ruler above the tracks shows bar
numbers by default. To see minutes and seconds, choose **Elapsed time** under
**Ruler labels** in [Timeline preferences](/2.1/guide/preferences#timeline).
For help moving, splitting and trimming clips, see
[Arranging the Timeline](/2.1/guide/timeline).

## The status bar

A thin strip along the very bottom of the window holds two timeline controls:

- A **zoom** control (magnifying-glass icon) with **−** and **+** buttons either
  side of the current zoom percentage. Double-click the percentage to
  [set an exact zoom level](/2.1/guide/timeline#zooming).
- A **grid** control (grid icon) that sets how coarse the timeline grid is:
  **Bar**, **Beat**, **Half beat**, **Quarter beat**, or **Free**. This is the
  interval that clips, markers, the playhead, and ranges snap to, and it is saved
  with your project. See
  [Choosing the grid](/2.1/guide/timeline#choosing-the-grid).

![Status bar showing the zoom controls and Beat selected beside the grid icon](/2.1/images/window-status-bar.png)

When you [select several clips](/2.1/guide/timeline#working-with-several-clips-at-once),
the right end of the status bar shows how many are selected.

## Track headers

Each track has a header on the left with its controls:

- A **volume** fader.
- A **Pan** control (just under the fader) to place the track left or right.
- **Mute** and **Solo** buttons — mute silences a track; solo plays only the
  soloed track(s).
- An **Import** button to bring an audio file straight onto that track (available
  while the track is empty) — a quick alternative to dragging from the
  [Library](/2.1/guide/library).
- A **Remove track** button to delete the track.
- An export icon (**Export this track…**) to
  [export that track as its own audio file](/2.1/guide/export-tracks).
- A **track effects** toggle that shows or hides the [Track FX](/2.1/guide/mixing) for
  that track.
- An **automation** toggle that shows or hides the track's
  [automation lanes](/2.1/guide/mixing#automation-changing-settings-over-time), where
  you draw curves that change settings over time.

Single-click a track's **name** to rename it in place.

Drag the edge of a track header to resize it, and drag headers to reorder tracks.
If a track feels cramped, make it taller or widen its header so the controls
are easier to reach.
The overall level of your mix is shown by the master output meter.

![Close-up of a single track header showing its controls](/2.1/images/window-track-header.png)

## The bottom panel

The panel across the bottom has five tabs:

- **Files** — browse folders, listen, detect tempo and key,
  [tag your songs](/2.1/guide/files#organise-songs-with-tags) and
  [filter your collection](/2.1/guide/files#find-a-match-with-filters) before importing.
- **Library** — the audio in this project. [Separate a song into stems](/2.1/guide/stems)
  or [drag an item onto the timeline](/2.1/guide/library#adding-audio-to-the-timeline).
- **Track FX** — the effects for the selected track. See
  [Mixing & Effects](/2.1/guide/mixing).
- **Plugins** — the **VST3** effect plugins on the selected track. See
  [Plugins](/2.1/guide/plugins).
- **Project FX** — the shared **Reverb**, **Delay**, and **Glue Compressor**,
  plus the **Safety Limiter** for the final output.

The project remembers the tab you last used, so you can pick up where you left
off.

Need more room to arrange? Collapse the panel from its header, with
<kbd>Ctrl</kbd>+<kbd>J</kbd>, or **View ▸ Toggle Library / FX Panel**. Use the same
control to bring it back.

![The bottom panel showing its tabs](/2.1/images/window-bottom-panel.png)

## Choosing your audio output

Silverdaw plays through your chosen audio output device, and you can switch
devices at any time without leaving the timeline. If you press play and hear
nothing, this is the first thing to check.

You can set the output in **Edit ▸ Preferences… ▸ Audio**, and a project can also
remember its own device in [Project Properties](/2.1/guide/projects#project-properties).
Choosing **Use Application Settings** for a project clears its override, so the
device from Preferences is used instead.

<GuideVideo video="preferences" :start="195" label="Choose the sample rate, output device and drivers" />

If a device tends to go to sleep and clip the start of playback (common with some
USB audio devices), turn on its **Keep awake** checkbox in **Preferences… ▸
Audio**.

Use the output button in the transport to switch devices for the current project.
Choose **Rescan output devices** after connecting new hardware. If a project's
saved device is unavailable, **Saved Audio Output Device Not Available** explains
that playback continues through the default device while the saved preference
remains unchanged.

Your recording input is separate, and is chosen in the
[Record Audio](/2.1/guide/recording) dialog rather than here.

## The Clip Editor

Double-click a clip (or right-click it and choose **Open ▸ Clip Editor**) to open
the **Clip Editor**, a focused window for detailed work on a single clip: matching
tempo, shifting pitch, slicing into loops, shaping volume, and more. See
[Editing Clips](/2.1/guide/clip-editor).
