# Arranging the Timeline

Start with a few clips and build up from there. The timeline lets you try a
different order, repeat a favourite section, or bring another track in at just
the right moment. This page explains how to move things and keep them in time.

![The timeline with clips arranged across several tracks](/2.1/images/timeline-arranging.png)

## Tracks and clips

Audio lives on horizontal **tracks**, and each piece of audio is a **clip**. You
can have as many tracks as you need — add one with **File ▸ Add Track…**
(<kbd>Ctrl</kbd>+<kbd>T</kbd>). A new track is selected automatically, so pasting a
clip, the mute / solo shortcuts, and the FX rack all act on it straight away. Drag
a track header to reorder tracks, and drag its edge to resize it — it stops
shrinking where its own buttons would start to squash.

You can also import directly as you arrange: drag a single audio file from
Windows Explorer, or a row from the [Files tab](/2.1/guide/files), onto a track
to import and place it there. Drop it on empty timeline space to create a new
track. Dropping several files creates one new track per file at the same timeline
position. As you drag, a marker shows where the audio will land, just as it does
when you drag from the Library.

## Moving and editing clips

Click a clip to select it. Look for the thicker border and the change in
contrast between the waveform and its background.

<GuideVideo video="clips" :start="99" label="Split a clip and copy it to another track" />

For most changes, you can drag the clip directly or right-click it for a menu:

- **Move** — drag a clip along a track, or to another track.
- **Split at Playhead** (<kbd>S</kbd>) — in a clip's right-click menu, choose
  **Edit ▸ Split at Playhead** to cut it into two at the playhead. The menu-bar
  command is **Edit ▸ Split Clip at Playhead**.
- **Edit ▸ Duplicate** in the clip's right-click menu (<kbd>D</kbd>) — make a
  copy, including any **Brake** or **Backspin** effect. In the menu bar,
  use **Edit ▸ Duplicate Clip**.
- **Edit ▸ Cut**, **Copy**, **Paste** (<kbd>Ctrl</kbd>+<kbd>X</kbd> / <kbd>C</kbd> /
  <kbd>V</kbd>) — move clips around or between tracks. <kbd>Ctrl</kbd>+<kbd>V</kbd>
  pastes onto the selected track at the playhead. You can also **right-click an
  empty track lane and choose Paste** to drop a copied clip onto that track — click
  first to place the playhead where it should land.
- **Delete** (<kbd>Delete</kbd>) — remove a clip.
- **Trim** — drag a clip's edge to shorten or extend how much of it plays. A
  [linked clip](/2.1/guide/library#linked-clips) can't be edge-trimmed on the
  timeline — unlink it first, or edit its shared trim in the Clip Editor.
- **Colour** — right-click a clip and choose **Colour** to tag it, which makes a
  busy arrangement easier to read.
- **Rename** — double-click a clip's **title strip** (the thin band along its top)
  to rename it in place. Double-clicking the clip's body opens the
  [Clip Editor](/2.1/guide/clip-editor) instead.
- **Open ▸ Scratch Editor** — start a scratch session using the clip. Saving the
  session creates or updates a reusable Scratch item in the
  [Library](/2.1/guide/library), without replacing the clip. See
  [Scratch Editor](/2.1/guide/scratch-editor).
- **Edit ▸ Lock** / **Unlock** — lock a clip (or press
  <kbd>Ctrl</kbd>+<kbd>L</kbd>) so it can't be moved or edited by accident. A
  locked clip shows a small padlock on its title strip.
- **Transform ▸ Separate Stems** — [isolate a voice, drums, bass or the
  remaining sounds](/2.1/guide/stems) from just this clip. Each part gets
  its own track and stays lined up with the original.
- **Transform ▸ Split Stereo Channels…** — split a stereo clip's **Left** and/or
  **Right** channel onto its own new track. A small picker
  lets you choose which channels to split out; each one you pick lands on a fresh
  track as a stereo clip carrying only that side. It's non-destructive, and each
  new clip inherits the source's grid and tempo matching, just like a stem. (The
  option only appears for stereo clips.)

To clean up the end of your arrangement, **Edit ▸ Trim Project to Last Clip**
(<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>) shortens the project to finish at
your final clip.

## Working with several clips at once

You can select more than one clip and edit them together:

- Click the first clip, then **Shift-click** the last clip on the same track
  to select both and everything between them.
- **Ctrl-click** a clip to add or remove individual clips from the selection,
  even across different tracks.

![Two selected vocal clips with an unselected clip between them](/2.1/images/timeline-selection.png)

<GuideVideo video="clips" :start="169" label="Select and lock clips across tracks" />

When you select two or more clips, the bottom-right corner of the status bar
shows the total. Check it before moving or deleting a group, especially if
some of the clips are off screen.

![The status bar reads 2 clips selected](/2.1/images/selection-count.png)

With several clips selected, you can:

- **Move the group** — drag any selected clip and the whole selection moves
  together, keeping each clip's position and track relative to the others. The
  move is refused as a whole if any clip wouldn't fit or is locked.
- **Nudge the group** — <kbd>Shift</kbd>+<kbd>←</kbd> / <kbd>→</kbd> shifts every
  selected clip together (hold <kbd>Alt</kbd> as well for a finer nudge).
- **Edit the whole selection** — with more than one clip selected, right-click
  any of them for a dedicated menu that offers **Copy**, **Cut**, **Lock**,
  **Colour**, **Duplicate**, and **Delete** for all of them at once (in place of
  the usual single-clip menu). <kbd>Delete</kbd>, <kbd>Ctrl</kbd>+<kbd>L</kbd>
  (lock), and **Duplicate** also act on every selected clip.
- **Copy, cut, and paste the group** — <kbd>Ctrl</kbd>+<kbd>C</kbd> /
  <kbd>X</kbd> / <kbd>V</kbd> carry the whole selection. Paste drops it at the
  playhead, starting on the selected track and keeping each clip's relative
  timing and track, and is refused as a whole if it wouldn't fit.

Each of these group edits counts as a single undo step. A plain click on one clip
goes back to selecting just that clip.

## Snapping to the grid

By default, clips **snap to the timeline grid** as you drag. Leave snapping on
when you're joining loops; it helps you avoid small gaps and timing slips.
For a deliberate offset, hold <kbd>Alt</kbd> while dragging to place a clip
freely between grid lines.

Snapping applies to almost everything you move in time: clips (and groups of
clips), the playhead, the boundaries of a
[timeline range](#playing-a-timeline-range), clip edges when you trim them,
[markers](#markers) when you drag them, and clips dropped in from the Library.

### Choosing the grid

The **grid** control in the [status bar](/2.1/guide/the-window#the-status-bar) —
the grid icon at the bottom-left of the window — sets how coarse that grid is.
Choose how closely you want clips and the playhead to snap:

- **Bar** — snap to whole bars only. Good for arranging whole sections.
- **Beat** — snap to each beat.
- **Half beat** — snap to eighth notes.
- **Quarter beat** — snap to sixteenth notes. This is the default, and the
  finest musical setting.
- **Free** — nothing snaps. You can still use the grid lines as a visual guide.

The [zoom level](#zooming) affects which lines you can see, not where clips
snap. The snap setting is saved with the project, and changing it doesn't mark
the project as unsaved.

The keyboard follows the same setting: <kbd>←</kbd> / <kbd>→</kbd> step the
playhead to the next or previous snap position, and <kbd>Shift</kbd>+<kbd>←</kbd>
/ <kbd>→</kbd> do the same for the selected clip. With **Free** selected, these
keys move by a quarter beat from the current position, even if it's off the grid.

## Beat Repeat

**Beat Repeat** creates a tempo-aligned repeat region on one track. Move the
playhead to the beat where it should start, then right-click a clip or an empty
track lane and choose **Effects ▸ Beat Repeat**. Choose the region length
(**1/2 Beat**, **1 Beat**, **2 Beats**, or **1 Bar**), then choose its repeat
division (**1/4**, **1/8**, or **1/16**).

The repeat starts at the snapped playhead, not at the pointer location where you
opened the menu. A track cannot have overlapping Beat Repeat regions. To remove
one, right-click a clip it crosses, choose **Effects ▸ Beat Repeat**, then choose
the listed checked region.

## Crossfading between clips

When two clips sit side by side on the same track, you can **crossfade** between
them so one fades out smoothly as the next fades in — handy for blending the end of
one loop into the start of another, or easing between two sections.

To create a crossfade, put the two clips next to each other on a track, then **drag
the facing edge of one clip so it extends over its neighbour**. The region where
they overlap becomes the crossfade. As you drag, Silverdaw marks the overlap with a
diagonal hatch; when you release, it draws the crossfade curves across both clips.
The earlier clip fades out while the later one fades in.

![Two vocal clips overlapping on the same track, with opposing fade curves across the overlap](/2.1/images/timeline-crossfade.png)

::: tip
Crossfades are made by dragging a clip's **edge** over its neighbour, not by
dragging its body — clip bodies can't overlap and simply butt up against each
other. A [linked](/2.1/guide/library#linked-clips) or **locked** clip can't be
edge-trimmed, so unlink or unlock it first (see
[Moving and editing clips](#moving-and-editing-clips)).
:::

Right-click a clip that's part of a crossfade to change or remove it:

- **Crossfade to next** / **Crossfade from previous** — pick the shape of the fade:
  - **Smooth blend** — an equal-power crossfade that keeps the blend sounding
    even in level through the transition. Good for most musical transitions.
  - **Fade out / in** — straight fades, with one clip dropping in level as the
    other rises. Useful when you want a simpler, more obvious handover.
- **Remove Crossfade to Next Clip** / **Remove Crossfade from Previous Clip** —
  take the crossfade off again.

A clip can fade in from the clip before it and fade out into the clip after it at
the same time. Crossfades play back live and are included when you
[export your mix](/2.1/guide/export).

## Reading the ruler

The ruler above the tracks shows bar numbers by default. The first bar is **1**.
If you want a few bars of lead-in before bar one, set **Bar counter start** to
0 or lower in [Project Properties](/2.1/guide/projects#project-properties).

To find a moment by time, open **Edit ▸ Preferences… ▸ Timeline**. Under
**Ruler labels**, choose **Elapsed time** and click **Save**. The ruler counts
from `00:00` in minutes and seconds, adding hours from the one-hour mark.
Choose **Bar numbers** to count bars instead. This choice applies to all your
projects. It changes the labels, not where clips snap.

![Elapsed time above the vocal waveform, with the beat grid still visible](/2.1/images/timeline-time-ruler.png)

## Tempo, beats, and the grid

Everything lines up against the project **tempo** and its beat grid.

- When you import audio, Silverdaw detects its **tempo (BPM)**, **key**, and
  **beat positions** automatically, so clips can be matched to the project.
- Unless you've set the tempo yourself, a new project takes its tempo from
  the **first musical clip** you place on the timeline with a detected BPM.
  Importing a song into the Library alone doesn't set the tempo. Later clips
  and simple samples don't change it. You can fine-tune the tempo afterwards
  from the transport bar (see
  [Changing the project tempo](#changing-the-project-tempo)). This is on
  by default; switch off **Set project tempo from first clip** in
  **Preferences… ▸ Timeline** to keep the project at its current tempo instead.
- If detection is uncertain, you can set a clip's **BPM by hand** and slide the
  beat grid across its waveform to line it up. This is done in the
  [Clip Editor](/2.1/guide/clip-editor#matching-tempo-warp), and is explained in
  [Beat markers and how they are worked out](#beat-markers-and-how-they-are-worked-out).
  If the tempo of a whole file was read wrongly, correct it once in the Library
  with **Edit BPM…** — see
  [Correcting a tempo](/2.1/guide/library#correcting-a-tempo).
- The project's own tempo can be set from the transport bar or in
  [Project Properties](/2.1/guide/projects#project-properties), and can be
  changed at any time — see
  [Changing the project tempo](#changing-the-project-tempo).

Once the project tempo is set, Silverdaw uses
[Warp](/2.1/guide/clip-editor#matching-tempo-warp) to match musical clips
you drop onto tracks to that tempo. For example, set the project to 100 BPM
before adding a 120 BPM song and even that first song will play at 100 BPM.
Simple samples keep their own speed. To keep music at its own speed too,
turn off **Auto-warp clips to project tempo** in **Preferences… ▸ Timeline**.

For a file whose BPM is marked with `~`, the detected value is a rough average.
Auto-warp applies one uniform stretch, so the grid can drift as the recording
changes tempo. Split the clip into steadier sections and refine each section's
beat grid for closer alignment — see
[When the beat markers drift](#when-the-beat-markers-drift).

Once a clip's tempo has been detected, Silverdaw also nudges it so its bars line
up with the project's bar grid — so slicing, splitting, and marker placement stay
on the beat, even when a clip begins with a little silence before its first beat.
Clips with no detected beats (such as simple samples) are left exactly where you
placed them. Switch this off with **Align clips to the beat grid after analysis**
in **Preferences… ▸ Timeline**.

Getting the grid right is what makes loops, slicing, and snapping all fall neatly
into place.

<GuideVideo video="preferences" :start="90" label="Set up playback, automatic tempo matching and beat alignment" />

### Changing the project tempo

The project tempo is not something you have to settle on up front. **You can
change it at any time** — before you start, halfway through, or once the whole
remix is arranged — from the transport bar or in
[Project Properties](/2.1/guide/projects#project-properties). Silverdaw retimes
the arrangement around the new tempo, so you don't have to move or redraw it by
hand.

Everything that names a musical place moves with the music, so a clip on bar 9
stays on bar 9:

- **Clips** keep their bar and beat positions. A clip that follows the project
  tempo is also re-stretched, so it still fills the same number of bars and stays
  in time with everything else.
- **Clip [volume shapes](/2.1/guide/clip-editor#shaping-a-clip-s-volume)** are
  resized whenever the clip they are drawn on is re-stretched, so each fade and
  dip stays over the same part of the sound.
- **[Track automation](/2.1/guide/mixing#automation-changing-settings-over-time)**
  lines are stretched or squashed to match, so a filter sweep written across the
  chorus still runs across the chorus.
- **[Markers](#markers)**, the playhead, and any
  [timeline range](#playing-a-timeline-range) move with the bars they mark.

Slow the project down and the arrangement spreads out; speed it up and it packs
in — but its musical shape, and the way it lines up, are unchanged.

Which clips are re-stretched depends on how each one is set:

- While **Auto-warp clips to project tempo** is on (**Preferences… ▸ Timeline**),
  a clip with a detected tempo is warped to the new project tempo for you.
- A clip set to **Follow project BPM** in the
  [Clip Editor](/2.1/guide/clip-editor#matching-tempo-warp) always tracks the
  project tempo.
- A clip **pinned** to a fixed tempo or stretch is deliberately left alone. It
  keeps its own speed and length, and simply moves to keep its place in the bars,
  so it covers a different number of bars at the new tempo.

::: tip
Try your remix at a few different tempos. Nudge the BPM up or down while it plays
and listen — you can always set it back.
:::

### Setting the tempo in the transport bar

The transport bar's **BPM** box is the quickest way to set the tempo.

- **Type a tempo.** Click the box and its value is selected, so you can type
  straight over it. Press <kbd>Enter</kbd>, or click away, to apply it. Press
  <kbd>Esc</kbd> to leave the tempo as it was. Click and drag across the value
  instead if you want to replace only part of it.
- **Nudge it.** Use <kbd>↑</kbd> / <kbd>↓</kbd>, the small arrows beside the
  value, or the mouse wheel over the box, to move the tempo by 1 BPM at a time.
  Hold <kbd>Alt</kbd> for fine 0.01 BPM steps.

Tempos are always shown to two decimal places. If you make several quick
adjustments in a row, Silverdaw waits until you stop before retiming the
arrangement, so a large change stays smooth.

## Beat markers and how they are worked out

The faint vertical lines drawn across a clip's waveform are its **beat
markers**. They are Silverdaw's picture of where the beats fall in that piece of
audio, and they are what **Chop to Grid** and the Clip Editor's slicing measure
against. They also decide where a clip lands when you drag it: instead of
lining up the clip's left edge, Silverdaw lines up the clip's first beat marker
with the [timeline grid](#choosing-the-grid), so the music falls in time rather
than the block. So it is worth understanding where these markers come from.

### It is a fixed grid, not a list of beats

Silverdaw uses two pieces of timing information from the file's analysis:

1. **The tempo** — one BPM value for the whole file.
2. **Where that tempo lines up with the music** — the point the grid is anchored
   to, worked out from the beats it heard across the whole file rather than from
   any single one of them.

From just those two numbers Silverdaw draws the beat markers like a **metronome
running at a fixed speed**: start at the anchor point, then place a marker every
beat at exactly the same spacing, all the way to the end of the file. The markers
are *not* individually placed on each drum hit it heard.

An even grid keeps the markers consistent when you split, duplicate, trim, or
move a clip. Both halves of a split share the same grid, so their slices still
line up when you put them back together.

::: tip
A useful mental picture: the analysis is Silverdaw tapping along to the whole
track and then setting a metronome to the average speed it tapped. It is a guide to the timing,
not a guarantee that every hit will land on a line.
:::

### When the beat markers drift

Because the grid is perfectly even, it can only stay lined up if the music is
perfectly even too. Detection is **not always exact**, and this is normal:

- **Programmed music** (made on a computer or drum machine) usually holds one
  exact tempo from start to finish, so a single fixed grid fits it beautifully.
- **Live and older recordings** — a band playing together, tape, vinyl rips,
  anything not made to a click — naturally speed up and slow down a little. A
  fixed grid cannot follow that.

When the music drifts, the markers and the music **gradually pull apart over the
length of the track**. The start may look perfect, the middle slightly off, and
by the end the markers can sit noticeably early or late. A tiny error of a
fraction of a BPM is inaudible over one bar but adds up over four minutes.

Silverdaw flags this where it can: a file whose tempo wanders shows an amber
`~ 124.37 BPM` badge on its Library tile instead of a plain one. Treat that as a
hint that the grid is an approximation.

::: tip
If every marker is early or late by the same amount, move the grid. If the
markers gradually drift away from the music, check the tempo and try shorter
sections. Moving the grid alone won't fix a changing tempo.
:::

### Fixing it: move the grid

If the whole grid is simply in the wrong place — every marker equally early or
late, or landing on the off-beat — you don't need to re-detect anything. Open the
clip in the [Clip Editor](/2.1/guide/clip-editor) and use the **Beat grid**
panel to move it: type the correct **BPM**, halve or double it with **÷2** and
**×2**, slide the whole grid across the waveform, nudge it in 5 ms steps, or
shift it by **½ beat**. See
[Fixing the detected tempo](/2.1/guide/clip-editor#fixing-the-detected-tempo).

If the **tempo of the whole file** was read wrongly — most often at half or double
the real speed — fix it once at the source instead: right-click the item in the
Library and choose **Edit BPM…**. The markers respace themselves across every clip
and stem taken from that file, and nothing you placed on the timeline moves. See
[Correcting a tempo](/2.1/guide/library#correcting-a-tempo).

### Fixing it: work in shorter pieces

A small timing mismatch becomes more noticeable over a long recording.
Give Silverdaw a shorter, steadier section to work from:

1. **Split the track into shorter sections** — a verse, a chorus, an eight-bar
   loop. Use **Edit ▸ Split Clip at Playhead** (<kbd>S</kbd>) or trim the clip
   down.
2. **Save that section** to the Library as a **Music** sample
   (right-click the clip, then **Library ▸ Save as Sample…**).
3. **Reanalyse it** — right-click the new sample in the Library and choose
   **Reanalyse File**.

Each sample gets its own detected tempo and grid position. Listen to the result
and check the markers: a short, steady section is usually easier to line up,
but a recording with large tempo changes may still need more work.

It is worth doing this before you start chopping: accurate beat markers make
**Chop to Grid**, snapping, and looping all fall into place on their own.

## Moving the playhead

The **playhead** is the vertical line that marks where playback is. Click anywhere
on the **ruler** at the top of the timeline to place it there, or drag along the
ruler to move it (a grab cursor appears over the playhead). Press <kbd>Space</kbd>
to play or stop from the playhead.

You can also move it from the keyboard:

- <kbd>←</kbd> / <kbd>→</kbd> move the playhead by one grid step, and
  <kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>→</kbd> step it more finely.
- <kbd>Home</kbd> / <kbd>End</kbd> — or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>←</kbd> /
  <kbd>→</kbd> — skip to the start or end of the project and scroll the view there.

## Playing a timeline range

Drag across the ruler, away from the playhead, to select a time range across the
whole project. The range is shaded over every track. Dragging the playhead itself
still only moves the playhead.

The range snaps to the timeline grid. Hold <kbd>Alt</kbd> while dragging to
place its boundaries freely between grid lines. Drag to either edge of the view
and the timeline scrolls along with you, so a range can be longer than the part
of the project you can see; when you let go, the view comes back to the playhead
at the range start. A click on the ruler without dragging clears the range and
moves the playhead.

With a range selected, the transport's Play control becomes **Play Selection** and
starts at its beginning — as does <kbd>Space</kbd>. If the range starts off-screen,
the view scrolls to it. Playback pauses exactly at the end of the range, so playing
again replays the range from its start rather than carrying on past it.

Turn on **Loop Selection** in the transport, or press <kbd>L</kbd>, to repeat the
range instead of stopping at its end. The loop restarts seamlessly, and Reverb and
Delay tails continue naturally as it wraps. <kbd>L</kbd> does nothing when no range
is selected.

<GuideVideo video="drumsAndBass" :start="173" label="Select and loop two bars" />

<kbd>Esc</kbd> clears the range and turns off **Loop Selection** first. Without a
range, it then clears selected clips (and any selected automation point), keeping
the selected track; press it again to clear the track too. The range and its loop
setting are saved with the project, but are not undoable. Clear the range when
you want the usual full-project playback.

While a range is active, its start also acts as a temporary jump point: the
transport's previous and next buttons, <kbd>Ctrl</kbd>+<kbd>←</kbd> /
<kbd>Ctrl</kbd>+<kbd>→</kbd>, and a MIDI controller's Cue buttons all step to it,
without adding a saved marker.

To save the range as audio, open **File ▸ Export Mixdown…** or
**File ▸ Export Tracks…** and tick **Export selected range only**. The export
stops at the range end with no extra tail. See
[mixdown export](/2.1/guide/export#exporting-only-a-range) or
[individual track export](/2.1/guide/export-tracks#exporting-only-a-range).

![A shaded range above the vocal and drum tracks with Loop Selection turned on](/2.1/images/timeline-range.png)

## Markers

**Markers** are places in your arrangement you want to jump back to, such as the
start of a chorus or a drop. Each marker appears as a small green triangle on
the ruler and is saved with the project.

![Two green markers on the ruler with the red playhead between them](/2.1/images/timeline-markers.png)

- **Add or remove a marker** — press <kbd>M</kbd> to place a marker at the
  playhead. It lands at the **exact playhead position**, even if that isn't on a
  beat line, so it always sits precisely where you put it. Press <kbd>M</kbd>
  again at the same place to remove it.
- **Move a marker** — hold <kbd>Shift</kbd> and drag it along the ruler; it
  snaps to the [timeline grid](#choosing-the-grid). Hold <kbd>Alt</kbd> as well
  for a fine drag to any position at all. (A plain drag over a marker moves the
  playhead instead, so the two never get in each other's way.) A marker won't
  move onto a spot another marker already occupies.
- **Jump between markers** — press <kbd>Ctrl</kbd>+<kbd>←</kbd> and
  <kbd>Ctrl</kbd>+<kbd>→</kbd> to move the playhead to the previous or next
  marker. The start of an active [timeline range](#playing-a-timeline-range)
  counts as a marker here too.
- **Clear them all** — **Edit ▸ Clear All Markers** removes every marker in the
  project in one step. It's greyed out when there are none, and a single
  <kbd>Ctrl</kbd>+<kbd>Z</kbd> brings them all back.

::: tip
To place a marker exactly on a beat, move the playhead there first — with the
grid set to **Beat** or **Bar**, clicking the ruler or pressing <kbd>←</kbd> /
<kbd>→</kbd> lands the playhead right on the line, and the marker follows it.
:::

You can also set the transport's previous / next buttons to step through markers
instead of jumping to the project ends — see **Previous / next buttons** in
[Preferences… ▸ Timeline](/2.1/guide/preferences#timeline). On a
[MIDI controller](/2.1/guide/midi-controllers), the hot-cue pads jump to
numbered markers, and a shifted or dedicated clear pad toggles a marker at the
playhead exactly as <kbd>M</kbd> does.

## The metronome

The timing display includes a **Metronome** click. Switch it on to hear an audible
tick that follows the project tempo, so you can check by ear whether a loop or
beat sits in time. Toggle it from the timing display or by pressing <kbd>K</kbd>.
The metronome is **off by default**, and its on/off state is saved with the
project.

## Zooming

To see your arrangement from start to finish, choose **View ▸ Zoom to Fit**
(<kbd>Ctrl</kbd>+<kbd>F</kbd>). The view jumps to the start and can zoom out
as far as **0.1%** for a long project. As you zoom out, the ruler shows fewer
labels and the finer grid lines drop out so the timeline stays readable.

Point to the part of the timeline you want to zoom around. Pinch on a trackpad,
or hold <kbd>Ctrl</kbd> and turn the mouse wheel. You can also use the **−** and
**+** buttons in the status bar, **View ▸ Zoom In** (<kbd>Ctrl</kbd>+<kbd>+</kbd>),
or **Zoom Out** (<kbd>Ctrl</kbd>+<kbd>-</kbd>). The steps scale with your zoom:
one press of **Zoom In** takes you from 10% to 12%, or from 100% to 120%.

For an exact zoom, double-click the percentage in the status bar, type a value
from **0.1% to 800%** (such as `0.36`), then press <kbd>Enter</kbd> or click away.
<kbd>Esc</kbd> cancels. If you enter `0.36`, the status bar shows `0.4%`, but
the zoom stays at 0.36%. To check the level chosen by **Zoom to Fit**, open the
field and press <kbd>Enter</kbd> without editing. The exact zoom stays the same.

**View ▸ Reset Zoom** (<kbd>Ctrl</kbd>+<kbd>0</kbd>) returns to 100%.
**View ▸ Zoom Presets** offers 20%, 50%, 100%, 200%, 400%, and 800%.
<kbd>Ctrl</kbd>+<kbd>1</kbd> through <kbd>Ctrl</kbd>+<kbd>8</kbd> jump to
100% through 800% in steps of 100%.

## Automating changes over time

Effects and levels don't have to stay fixed — you can draw **automation** that
changes them across the timeline, such as a filter sweep or a fade. Automation is
edited in lanes under each track; see
[Automation](/2.1/guide/mixing#automation-changing-settings-over-time).
