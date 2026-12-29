# Exporting a Mixdown

Ready to hear your mix outside Silverdaw? **Export a mixdown** to make a single
stereo audio file. The export brings your arrangement, effects, automation,
and fades together, while the project stays editable.

To save separate, aligned files for individual tracks instead, use
[Export Tracks](/2.1/guide/export-tracks).

Export captures current plugin settings. Save the project too if you want to
keep those settings and your arrangement for later editing.

## Exporting

Check **Mute** and **Solo** before you export. A mixdown includes only the
tracks you'd hear on playback.

Choose **File ▸ Export Mixdown…** (<kbd>Ctrl</kbd>+<kbd>M</kbd>). This is available
once your project contains audio to render.

![The Export Mixdown dialog](/2.1/images/export-dialog.png)

Choose an **Output file**, or use **Browse…** to choose where to save it. When
you have finished the settings below, click **Export**.

## Choosing a format

Not sure which **Format** to use? Choose **WAV (PCM / float)** if you want to
keep a high-quality copy or work on the mix elsewhere. Choose **MP3 (lossy,
16-bit)** for a smaller file to share. **FLAC (lossless)** keeps the audio
without loss in a smaller file than WAV; **AIFF (lossless)** is another
uncompressed option.

Audio is processed internally in high-quality 32-bit floating point from start to
finish, and converted to the final bit depth only when you export. Mixdown defaults
to **16-bit**, with 24-bit and 32-bit float also available depending on the
format:

- **WAV:** 16 / 24 / 32-bit float
- **FLAC** and **AIFF:** 16 / 24

For a 16-bit WAV, FLAC, or AIFF export, turn on **Dither**. It helps smooth the
small rounding errors that occur when reducing the audio to fewer levels.

Choose a **Sample rate** of **44.1 kHz** or **48 kHz**. For MP3, choose a
**Bitrate** of **128 kbps**, **192 kbps**, or **320 kbps**.

## Adding tags

**Tags (optional)** lets you add **Title**, **Artist**, **Album**, **Year**,
**Genre**, and **Comment** details to the exported file.

## Loudness and level

Under **Loudness**, leave **None – export as-is** selected to keep the levels
you mixed. To aim for a particular listening level, choose a preset or select
**Custom target…** and fill in both fields:

- **Target LUFS** sets the overall loudness, from −30 to −6.
- **Ceiling dBTP** limits the highest peaks, from −9 to 0.

Type a value or use the arrows beside either field to adjust it in steps of 0.1.

![Custom target… with arrows beside Target LUFS and Ceiling dBTP](/2.1/images/export-custom-loudness.png)

See [Loudness and levels](/2.1/guide/digital-audio-basics#loudness-and-levels)
if those units are unfamiliar.

## Choosing where the render starts and ends

Use **Start from bar** to skip a lead-in. Under **End time**, leave
**Trim to end of last clip** selected to follow the arrangement. This is
the default unless the project has a saved **Fixed time** setting.
To finish at a particular time, choose **Fixed time** and
enter a position measured from the project start, not from **Start from bar**.

Under **Tail or fade**, choose how the mix should end. With **No fade**,
set **Tail** to between 0 and 60 seconds to let effects such as reverb
and delay ring out. The extra time can include later audio, not just
silence. Plugins and shared effects can also extend a full mixdown.
To stop at an exact point, export a range.

### Fade the mix to silence

Select **Fade out** and enter a duration in seconds. For example, enter
`2.5` to fade the whole stereo mix over its final two and a half seconds.
The fade ends at the last audible clip, your fixed end time or the end of
your selected range. It doesn't change playback or the clips themselves.

![Fade out selected for 2.5 seconds under Tail or fade, with Tail disabled](/2.1/images/export-fade.png)

The duration must be greater than zero and fit both the export range and
the final audible clip after trimming and tempo changes. If the last
clip is short, use the maximum shown in the message or a smaller value.
**Fade out** disables **Tail** without losing its value. Choose **No fade**
to use the tail again.

### Exporting only a range

Before opening the dialog, drag across the
[timeline ruler](/2.1/guide/timeline#playing-a-timeline-range) to select the
section you want. Then tick **Export selected range only**.

The file begins at the range start and stops at the range end, including any
effects already ringing at the start. **Start from bar**, **End time** and
**Tail** are disabled. You can still choose **Fade out** within the range.

![Export selected range only ticked, with Fade out available and the start bar, end time and tail disabled](/2.1/images/export-selected-range.png)

You do not need to turn on **Loop Selection**. The checkbox starts unchecked
each time you open the dialog and is unavailable without a timeline range.

## After exporting

Play the file back and listen to the opening, transitions, and ending. If
something needs changing, return to the project, adjust it, save, and export
again. Exporting doesn't replace your editable project.
