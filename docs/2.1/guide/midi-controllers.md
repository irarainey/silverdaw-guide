# MIDI Controllers

Prefer a platter and faders to a mouse? A supported **MIDI DJ controller** can
move through your arrangement, control playback, adjust the selected track,
and record patterns in the [Scratch Editor](/2.1/guide/scratch-editor).
Check the supported-deck list below before connecting one: support depends on
the exact model.

## Connect and enable a controller

1. Turn down the master and headphone levels. Connect and turn on the
   controller, leaving its controls still while it starts.
2. Open **Edit ▸ Preferences… ▸ MIDI**.
3. Choose **Rescan MIDI inputs** if it is not listed.
4. Tick a recognised controller to enable it straight away. Click **Save**
   to keep that choice or **Cancel** to restore your previous selection.

You can enable several controllers. Inputs marked **Not supported yet**
can't be enabled.

<GuideVideo video="preferences" :start="266" label="Set up a Pioneer DDJ-RB and choose a default deck" />

Each enabled controller keeps its own settings:

- **Play audio while moving the main timeline** makes platter movement audition
  audio while you move through the timeline. It is off by default.
- **Crossfader direction** chooses **Left to right** or **Right to left**.
- **Default deck** applies when you have no saved deck selection. Choose
  **Deck 1 (Left)** or **Deck 2 (Right)**, or leave **None** selected to
  start with both decks enabled.
- **Scratch travel** sets how far the sound moves with each turn of the
  jog wheel. Try **50%** for finer control or **100%** for longer strokes.
  **Reset** restores **75%**. Click **Save**, then try another stroke.
  This doesn't change the timeline, the virtual deck or a recorded take.

The crossfader is used when recording in the Scratch Editor. It does not change
the ordinary project mix.

## Using a controller

Available controls depend on the controller profile. On supported hardware,
Silverdaw can use controls such as:

- **Play** to start or pause playback.
- **Cue** to move to the previous marker, and **Shift + Cue** to move to the
  next marker where the controller supports it. The start of an active
  [timeline range](/2.1/guide/timeline#playing-a-timeline-range) counts as a
  marker for these.
- **Sync** as a jog modifier that snaps jog movement to timeline grid lines. It
  does not synchronise tempo.
- **Headphone Cue / PFL** to turn a physical deck's controls on or off in
  Silverdaw, where the controller supports it. Each deck is independent, so
  both can be active. In the [Scratch Editor](/2.1/guide/scratch-editor),
  use it to choose a deck. Press it again on the only selected deck to
  switch headphone monitoring on or off.
- A platter or jog wheel to move the playhead. With **Play audio while moving
  the main timeline** enabled, touching and moving a compatible platter can
  audition audio.
- A **Browse** control to navigate tracks and clips:
  - Turn **Browse** to select timeline tracks.
  - Press **Browse** to enter clip-browse mode for the selected track, then turn
    it to select clips. Hold **Shift** while turning to extend the clip
    selection.
  - Press **Browse** again to leave clip-browse mode. A selected track with no
    clips cannot enter this mode.
  - Hold **Shift** while turning **Browse** to zoom the timeline when
    clip-browse mode is off, where the controller supports it.
- Hot-cue pads to jump to numbered timeline markers. Where supported, a shifted
  or dedicated clear pad toggles a marker at the playhead — removing the marker
  the playhead sits on, or adding one there when it isn't on one. This is the
  same action as the <kbd>M</kbd> key.
- Channel faders, EQ, filters, and master level controls to adjust the selected
  track or project when the profile provides them.

While the [Scratch Editor](/2.1/guide/scratch-editor) is open, its controls
take over the controller's platter, crossfader, and playback controls for the
scratch session.

## Matching physical controls to Silverdaw

Some decks report their starting positions when they connect. For example,
the DDJ-RB can set the master volume, headphone level and scratch crossfader.
The DDJ-200 reports the crossfader only. If a control doesn't send its
position, move it gently to set it.

Selecting a track never copies the deck's settings onto it. Its volume,
**Tone** and **Filter** stay as saved until you move the corresponding
fader or dial. Only that control catches up to the hardware.

### Why can't I move a slider on screen?

By default, an active deck locks the controls it can operate. To use the
mouse too, open **Edit ▸ Preferences… ▸ MIDI** and find your controller.
Under **Main timeline**, untick **Lock mapped volume, Tone and Filter
controls in the app while a deck is active**. This includes master volume
if your deck controls it.

To move the crossfader with the mouse, under **Scratch Editor** untick
**Lock the on-screen crossfader and keyboard cuts while a deck is active**.
You can edit a recorded pattern even with the lock on. Click **Save** after
changing either lock.

## Cue a scratch in headphones

Find the first word of a vocal without playing it through the speakers.
You'll hear the live scratch even with the crossfader closed, but not the
backing or a replay of the take.

1. Plug headphones into the controller and start with the level low.
   Choose your main output in **Edit ▸ Preferences… ▸ Audio**.
2. In **MIDI**, set **Headphone cue output**. If the mix plays through
   speakers or a separate interface, choose the controller's four-output
   driver. If the mix plays through that same four-output controller,
   choose **Use main output device**. Outputs 1/2 carry the mix and 3/4
   carry the cue.
3. Click **Save**. Open the [Scratch Editor](/2.1/guide/scratch-editor)
   and switch **Headphone Cue** to **On** at the top right. It starts
   off each time you open the editor.
4. Close the crossfader, move the platter and slowly raise the headphone
   level on the controller. Use the level knob, not the cue mix knob.

A stereo output alone won't work. For example, on a DDJ-RB, choose
**DDJ-RB ASIO — ASIO** rather than the Windows stereo output. If the
driver isn't listed, try **Rescan output devices** in **Audio**.

These controllers support headphone cue:

| Headphone volume | Controllers |
| --- | --- |
| MIDI knob | Pioneer DJ DDJ-RB, DDJ-400, DDJ-SB3; Numark DJ2GO2 Touch, Mixtrack Pro 3 |
| Built-in volume control | Pioneer DJ DDJ-SB, DDJ-FLX4; Hercules DJControl Starlight, Inpulse 200, 300, 500 |

If the cue is on but silent, turn the headphone level knob slowly. On
models with a MIDI knob, the cue stays muted until the deck sends a level.

## Supported MIDI decks

Silverdaw recognises these supported MIDI deck controllers. The exact controls
vary by model: not every deck has **Browse**, **Shift**, jog, pad, mixer, or
feedback mappings.

| Manufacturer | Supported decks |
| --- | --- |
| Denon DJ | MC7000 |
| Hercules | DJControl Inpulse 200, DJControl Inpulse 300, DJControl Inpulse 500, DJControl Starlight, DJControl MIX |
| Numark | DJ2GO2 Touch, Mixtrack 3, Mixtrack Pro 3 |
| Pioneer DJ | DDJ-200, DDJ-400, DDJ-800, DDJ-1000, DDJ-ERGO, DDJ-FLX4, DDJ-FLX6, DDJ-FLX10, DDJ-RB, DDJ-RR, DDJ-REV5, DDJ-REV7, DDJ-RX, DDJ-RZ, DDJ-RZX, DDJ-SB, DDJ-SB2, DDJ-SB3, DDJ-SR, DDJ-SR2, DDJ-SX, DDJ-SX2, DDJ-SX3, DDJ-SZ, DDJ-WeGO, DDJ-WeGO2, DDJ-WeGO3, DDJ-WeGO4, OMNIS-DUO, XDJ-AERO, XDJ-R1, XDJ-RR, XDJ-RX, XDJ-RX2, XDJ-RX3, XDJ-XZ |
| Reloop | Beatmix 2 MK2, Beatmix 4 MK2 |

If a controller does not appear, reconnect it and choose **Rescan MIDI inputs**.
Controllers labelled **Not supported yet** cannot be used by Silverdaw.

The Hercules DJControl Inpulse 200 MK2 and DJControl Inpulse 300 MK2 are not
supported. Similar model names do not guarantee compatibility.

## Troubleshooting

- Make sure the controller is powered on before opening Silverdaw, then choose
  **Rescan MIDI inputs** after connecting it.
- If a control does not respond, confirm the device is ticked in **MIDI** and
  click **Save**.
- When a controller's physical fader or knob does not match the on-screen value,
  move it gradually. Silverdaw catches up rather than making an abrupt jump.

### Check what your deck sends

Stop playback and turn down the output. Enable the controller in **MIDI**,
then open **Edit ▸ Preferences… ▸ Developer**. Under **MIDI diagnostics**,
click **Open MIDI Monitor…**. You don't need to turn on logging.

![MIDI Monitor with the message log and Startup positions section](/2.1/images/midi-monitor.png)

Choose **View Connection** to see the first messages your deck sent. To
check a single control, click **Clear**, move just that control slowly and
copy the relevant lines with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

To check starting positions, close the Scratch Editor and choose your
controller under **Startup positions**. If **Test Startup Positions** is
available, click it and leave the controls still for half a second. Click
**Copy Report** and paste the result somewhere before repeating the test
with one control in a different position. The test doesn't change your mix.

Review the reports before [sharing feedback](/2.1/guide/feedback). Leave out
personal information and Windows port identifiers. **Copy Report** doesn't
send anything.
