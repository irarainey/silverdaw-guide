# Scratch Editor

Use the **Scratch Editor** to add the sound of a record moving back and forth
under your hand. Record a pattern with a supported
[MIDI DJ controller](/2.1/guide/midi-controllers), or try the on-screen
controls, then refine the movements and save the result to the
[Library](/2.1/guide/library).

::: warning
A supported MIDI DJ deck gives you the most expressive control. Without one,
you can still try a simple pattern with the virtual deck, but its trackpad
and keyboard controls are experimental.
:::

## Open a scratch session

To open a separate scratch session, right-click a timeline clip and choose
**Open ▸ Scratch Editor**. For a Library item, right-click it and choose **Open
in Scratch Editor**. This does not change the clip you opened.

Move the platter to find a word or beat. You can record it on its own or
prepare something to scratch over. For backing, use **Backing deck**:

1. Select one or more **Tracks**.
2. Choose **From**: **Start** begins at the start of the project, while
   **Playhead** begins at the current playhead.
3. Choose a **Length** of **60s**, **120s**, or **Full**.
4. Click **Build**.

![Backing deck with controls for the tracks, start point and length](/2.1/images/scratch-backing.png)

On a supported MIDI deck with a mapped **Cue** control, press **Cue** to run the
same **Build** action with the current **Tracks**, **From**, and **Length**
settings.

Stop project playback or any file preview, then press <kbd>Space</kbd>
to hear the backing. If you change your selection,
click **Build** again. **Monitor** adjusts the backing level and **Scratch**
adjusts the scratch in the main mix. Neither changes headphone volume.

With a compatible deck you can [cue the scratch in headphones](/2.1/guide/midi-controllers#cue-a-scratch-in-headphones)
while the crossfader is closed.

## Record a scratch

Save any take you want to keep. Clicking **Record** clears the current draft
and arms recording. Nothing is recorded until you first touch or
move the platter. Click **Cancel** before that first touch to disarm it. Once
recording begins, click **Stop** to finish the take.

With a supported MIDI deck, use its platter and crossfader to perform the
scratch. If the controller has a mapped **Headphone Cue / PFL** control, press
the button for the physical deck you want to use. Press it again on the
only selected deck to turn headphone monitoring on or off.

The deck's **Play** button arms, cancels or stops recording. Press
<kbd>P</kbd> to hear your take instead. The backing starts from the beginning
of the section for both recording and replay. The pattern stores your
platter movements and cuts, not the backing or listening levels.

## Experimental virtual-deck controls

While a MIDI deck is active, you can still drag the platter with the mouse.
To use keyboard jogging, two-finger panning or tap-to-hold, disable or
disconnect all active decks.

- **Trackpad:** use a two-finger pan over the virtual platter. Moving right or
  down scratches forward; moving left or up scratches backward. The platter
  releases shortly after movement stops.
- **Tap:** use **Tap to toggle platter hold** to hold the platter, then tap again
  to release it.
- **Mouse:** click and drag around the platter to scratch while dragging.
- **Crossfader cut:** with no physical deck selected and the fader unlocked,
  press the configured **Scratch crossfader cut** key to
  close the crossfader, then press it again to reopen it. Set this to **Z** or
  **M** in **Edit ▸ Preferences… ▸ Effects**.

## Edit a pattern

Click **Play** and listen for the parts you'd like to tighten. The platter and
crossfader lanes show the movements you recorded; add, drag, delete, or nudge
their points to refine the timing. Undo and redo let you compare edits.
If you'd rather start a fresh pattern, choose **Clear**.

![A transformer-style pattern: repeated crossfader cuts break the platter movements into short bursts](/2.1/images/scratch-pattern.png)

### Scratch sound

In **Edit ▸ Preferences… ▸ Effects**, set **Scratch sound** to **Medium**
or **High** to soften the treble and add a little vinyl noise while you
hold the platter. Choose **Off** for a clean sound. This changes what you
hear while scratching, not the saved sample. To change how far the wheel
moves the sound, adjust [Scratch travel](/2.1/guide/midi-controllers#connect-and-enable-a-controller).

<GuideVideo video="preferences" :start="377" label="Adjust scratch sound and choose the keyboard cut key" />

## Save your scratch

Click **Save** at the bottom of the Scratch Editor to keep the editable
pattern and create or update its **Scratch** sample in the Library.
Drag that sample onto the timeline and edit the resulting clip
like any other clip. Saving closes the editor; it does not replace the timeline
clip that opened the session.

Right-click the saved **Scratch** sample in the Library and choose **Open in
Scratch Editor** to work on the same pattern again.

![The Scratch Editor reopened from the Library with the saved platter movements and crossfader cuts ready to edit](/2.1/images/scratch-reopened.png)

If you close with unsaved changes, **Save** in **Unsaved Scratch Pattern**
keeps the pattern in the project but doesn't create or update the Library
audio. To reopen your first take later, use **Save** at the bottom of the
editor before closing it.

## Scratch shortcuts

| Action | Shortcut |
| --- | --- |
| Play or pause the backing | <kbd>Space</kbd> |
| Build the backing | <kbd>B</kbd> |
| Arm, cancel, or stop recording | <kbd>R</kbd> |
| Play or stop the scratch pattern | <kbd>P</kbd> |
| Clear the pattern | <kbd>C</kbd> |
| Toggle the crossfader cut | <kbd>Z</kbd> or <kbd>M</kbd> |
| Close the editor | <kbd>Esc</kbd> |
