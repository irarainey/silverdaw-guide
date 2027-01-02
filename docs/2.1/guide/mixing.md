# Mixing & Effects

Can you hear the vocal clearly? Does the bass leave room for the drums?
Mixing is about helping the parts work together. Start with the track volumes,
then use effects where you want to change the sound.

## Track controls

Each track's header, on the left of the timeline, has the basics:

- **Volume** — in a new project the fader adjusts the level after **Track FX**
  and plugins. You can turn a track down without changing how hard it drives
  a compressor. Each project keeps its own fader position in the effects chain.
- **Pan** — just under the fader, places the track in the stereo field, from left
  to right. It's an equal-power control, so the level stays even as you pan. It
  snaps to the centre as you drag past it, and you can double-click it to centre
  it instantly.
- **Mute** — silences the track. (When it's muted, the button offers to
  **Unmute**.)
- **Solo** — plays only the soloed track(s) and silences the rest. (When it's
  soloed, the button offers to **Unsolo**.) When another track is already soloed,
  <kbd>Ctrl</kbd>-click a track's **Solo** button to switch the solo straight to
  that track — it solos the one you clicked and unsolos the other in a single
  step.

Select a track by clicking its header, then mute it with <kbd>Shift</kbd>+<kbd>M</kbd>
or solo it with <kbd>Shift</kbd>+<kbd>S</kbd>.

Clips on a track you cannot currently hear — because it is muted, or because
another track is soloed — are drawn faded on the timeline, so it is obvious at a
glance what is and isn't playing.

The overall level of your finished mix is shown by the master output meter.

If a fader or dial won't move, check whether your
[MIDI deck has locked the control](/2.1/guide/midi-controllers#why-can-t-i-move-a-slider-on-screen).

To save a track on its own, use its **Export this track…** icon or
**File ▸ Export Tracks…** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>).
Track export ignores mute and solo and does not apply the master output
controls. See [Exporting Individual Tracks](/2.1/guide/export-tracks) for
effect and length options.

::: tip
To set an exact level, **double-click a track's gain number** to type a value in
decibels (dB). Use the transport's **Master volume** slider to adjust the overall
level.
:::

## Track FX

Select a track and open **Track FX** in the bottom panel. Play a section that
shows what you want to change, then adjust one control at a time. If the panel
asks you to select a track, click its header on the timeline.

<GuideVideo video="overview" :start="303" label="Find Track FX and Project FX" />

![The three Tone controls and the Filter slider in Track FX](/2.1/images/mixing-tone-filter.png)

Every effect slider can be **double-clicked to reset** it to its default value.
Controls with a natural centre — such as **Filter** and the **Tone** bands — also
**snap to that centre** as you drag past it, so you can find the neutral position
without hunting for the exact spot.

- **Tone** — a three-band EQ with **Bass**, **Mid**, and **Treble**. Boost or cut
  each band; double-click a band to reset it to 0 dB.
- **Filter** — a single DJ-style sweep that runs from a low-pass filter (**LPF**),
  through off in the centre, to a high-pass filter (**HPF**). Perfect for
  build-ups and drops. Double-click to recentre it (off).
- **Compressor** — a single **Amount** control for gentle dynamics, evening out
  the level.
- **Punch** — an **Amount** control that boosts the attack of hits.
- **Saturation** — **Drive** adds warmth and grit; **Mix** blends the saturated
  sound with the original.
- **Bit Crusher** — **Rate**, **Bits**, **Boost**, and **Mix** create lo-fi
  digital grit.
- **Reverb** and **Delay** sends — how much of this track is sent to the shared
  project effects (below).

### What the track effects sound like

Use these descriptions as a starting point, not a checklist. You don't need an
effect on every track. Make a small change, listen in the mix, and keep it only
if it helps:

- **Tone** is an EQ — it changes the balance of different parts of the sound.
  **Bass** is the low thump and weight, **Mid** is much of the body of voices and
  instruments, and **Treble** is the bright detail in cymbals and similar sounds.
  Move a band above 0 dB to boost it or below 0 dB to cut it. For example, cutting
  **Bass** can make a boomy track lighter, while boosting **Treble** can make it
  clearer.
- **Filter** removes part of the sound. Move it left to **LPF**: a low-pass filter
  lets the low sounds through and removes the brighter high sounds, making the
  track darker. Move it right to **HPF**: a high-pass filter lets the brighter
  sounds through and removes the bass, making the track lighter and thinner. The
  centre position is **Off**. Sweeping between these positions is useful for
  transitions, build-ups, and drops.
- **Compressor** reduces the difference between the loudest and quietest parts of
  a track, which can make its level feel steadier. Raise **Amount** gently if a
  track jumps out in places. It uses automatic makeup gain, so a higher setting
  can also make the track seem louder; compare it with the setting reset before
  deciding.
- **Reverb** and **Delay** are sends: they copy some of the track to the shared
  project effect, while the original track stays audible. Raise a track's
  **Reverb** or **Delay** send to feed that effect. You must also raise that
  effect's **Mix** in **Project FX** to hear it.
- **Punch** boosts the first part of a hit, which can make drums and other
  percussive sounds feel more immediate. Start with a small **Amount**.
- **Saturation** adds harmonic warmth and grit. Raise **Drive** to make the
  effect stronger, then use **Mix** to decide how much of that changed sound you
  hear.
- **Bit Crusher** deliberately reduces digital detail for a lo-fi sound. Lower
  **Rate** or **Bits** for a rougher result, use **Boost** to make up level, and
  set **Mix** for how much of the effect you hear.

## Project FX

The **Project FX** tab holds the shared effects and final-output controls for the
whole project. Each track decides how much of itself to send to the shared
**Reverb** and **Delay** using its **Reverb** and **Delay** sends in
[Track FX](#track-fx).

![The shared Reverb controls in Project FX, where you shape the sound sent from individual tracks](/2.1/images/shared-reverb.png)

- **Reverb** — a shared reverb for a sense of space, with four controls:
  - **Size** — how large the space feels: small can feel close and tight, while
    large can feel more like a hall.
  - **Decay** — how quickly the reverb fades away.
  - **Tone** — brightens or darkens the reverb itself, without changing the dry
    track.
  - **Mix** — how much of the reverb effect you hear. At 0% the reverb is silent.
- **Delay** — a shared, tempo-locked echo:
  - **Time** — the spacing between echoes, in beats, locked to the project tempo
    (**1/4**, **1/8**, **1/8T** — an eighth-note triplet — or **1/16**). Select
    a beat division directly.
  - **Feedback** — how much each echo is fed back to make another echo. Higher
    settings make the repeats last longer.
  - **Tone** — brightens or darkens the echoes themselves.
  - **Mix** — how much delay effect you hear. At 0% the delay is silent.
- **Glue Compressor** — a single **Amount** control that gently brings the
  whole mix together after the shared effects.
- **Safety Limiter** — **Protect final output** caps the final output at
  **-1 dBFS**. It is on by default; clear it to turn the guard off.

The numeric controls read as a percentage — apart from **Time** — and you can
**double-click** one to reset it to 0%. This shared setup is what lets several
tracks sit in the same "room" together.

::: tip
To hear a shared effect, raise both its **Mix** in **Project FX** and the matching
track send in **Track FX**. Start with a small send on one track, then adjust the
shared effect to taste.
:::

## Plugins

Beyond the built-in effects, you can add **VST3** effect plugins to a track from
the **Plugins** tab in the bottom panel. They run as a chain after **Track FX**
and before pan and sends. See [Plugins](/2.1/guide/plugins).

## Turntable and scratch effects

Silverdaw's vinyl-style effects are separate from **Track FX**. They change a
single clip's ending or the feel of a scratch:

- **Brake** slows the final part of a clip down to a stop, like pressing stop on a
  turntable. The sound falls in pitch as it slows. Add it from **Effects ▸
  Brake** in a clip's right-click menu or the Clip Editor; choose its **Duration** and **Curve** in
  **Edit ▸ Preferences… ▸ Effects**. See
  [Brake and Backspin](/2.1/guide/clip-editor#turntable-effects-brake-and-backspin).
- **Backspin** replaces the final part of a clip with a fast reverse pull that
  slows to a stop, like a DJ pulling vinyl back. Add it from **Effects ▸
  Backspin** in the same places and
  choose its **Duration** and **Intensity** in **Edit ▸ Preferences… ▸ Effects**.
- **Scratch sound** applies only while a platter is held in the
  [Scratch Editor](/2.1/guide/scratch-editor#scratch-sound). It softens the
  held sound and adds a small amount of groove texture. **Off** is the clean,
  direct response; **Medium** and **High** add progressively more vinyl
  character.

<GuideVideo video="preferences" :start="339" label="Adjust the brake curve and backspin intensity" />

## Automation: changing settings over time

Once a setting sounds right, you may want it to change during the song.
**Automation** does that for you: draw a filter opening into a chorus, a level
dipping under a vocal, or a sound moving from left to right.

Click the **A** button on a track header to show its automation lane, then draw a
**breakpoint curve** — a line with points you can shape. The first lane is
**Filter**. The **A** button beside **Pan** opens a Pan lane instead.

Use the `+` button (**Add automation lane**) to show another parameter at the
same time, then choose its parameter in the lane's parameter picker. If the track
header is too narrow to show a parameter's full name, the picker shortens it and
gives the full name in its tooltip. A
parameter can appear in only one visible lane. The `x` button (**Remove this
automation lane**) only hides its lane; it does not delete the curve. Each lane
has its own height, and the visible lanes, their order, and their heights are
saved with the project. You can automate:

![A track with its automation lane open and a breakpoint curve](/2.1/images/mixing-automation.png)

![Two automation lanes below the vocal track](/2.1/images/mixing-two-lanes.png)

- **Filter**
- **Pan**
- **Tone** — **Bass**, **Mid**, and **Treble**
- **Reverb Send** and **Delay Send**
- **Compressor**
- **Punch**
- **Saturation Drive** and **Saturation Mix**
- **Crusher Rate**, **Crusher Bits**, **Crusher Boost** and **Crusher Mix**.
  **Crusher Bits** moves in whole steps from 1 to 16 bits.
- **Gain** — an overall track level applied after the effects

Working with automation points:

- **Add** a point by clicking on the curve; **drag** points to shape it.
- **Delete** a point by right-clicking or <kbd>Alt</kbd>-clicking it.
- **Nudge** the selected point with the arrow keys. Look for the blue point
  with a light outline. Undo or redo clears the selection.
- Raise, lower, or copy and paste a whole curve at once.
- To clear a curve, click **Reset automation**. That setting returns to its
  manual value, even if other lanes on the track are still active.

For an instant change rather than a gradual fade, drag or nudge one point to
the same time as another, at a different height. The line between them is
vertical: it reaches the first value, then jumps to the last. Click either
point at its own height to adjust it. If points share both time and height,
click the same spot repeatedly to select each in turn. The first and last
points of the lane can move up or down, but not left or right.

Each Track FX control also has an **A** button to automate it directly: the
control's slider sets the resting value, and a drawn curve overlays it over time.
While a curve is active, the slider follows the automation as the track plays, so
you can watch each control move. Automation plays back live and renders exactly the
same way in your exported mix.

Automation is anchored to the music, not to the clock. If you
[change the project tempo](/2.1/guide/timeline#changing-the-project-tempo), every
automation lane is stretched or squashed to match, so a sweep drawn across the
chorus still runs across the chorus.
