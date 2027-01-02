# Offline stem separation

Want the voice from one song and the drums from another? Silverdaw can
split a finished recording into four parts, called **stems**: **Vocals**,
**Drums**, **Bass** and **Other** (the rest of the mix). Silverdaw saves only the
[parts you select](#pick-the-parts-you-want).

**Your song stays on your computer.** You need an internet connection to
download the [models](#manage-separation-models) that recognise each part
and to install an optional GPU method. Once you have what you need, you can
separate songs offline. Your original file stays untouched.

<GuideVideo video="stems" />

## Try it with one song

1. Open [Silverdaw](/2.1/guide/installation), choose **New Project** and
   drag a song from File Explorer onto the timeline.
2. [Trim the clip](/2.1/guide/timeline#moving-and-editing-clips) to a
   chorus. Right-click it and choose **Transform ▸ Separate Stems**.
3. Tick **Vocals** and click **Start**. If prompted, click **Download**.
4. Click **Solo** on the new vocal track and press <kbd>Space</kbd>.
   You'll hear the voice without the original mix playing underneath.

![Vocals selected with the optional Remove Reverb & Echo setting turned on](/2.1/images/stems-vocal.png)

If the voice sounds like it's in a big room, try **Remove Reverb & Echo**
before clicking **Start**. Choose **Light**, **Medium** or **Strong**.
This setting applies only to this separation.

For a [whole song](#choose-a-clip-or-a-whole-file), it's worth setting
up your graphics processor (GPU) first.

## Speed up separation with your GPU

Silverdaw uses your main processor (**CPU**) by default. **Windows ML**
lets Silverdaw run the same models on a compatible GPU. Even the graphics
built into a laptop can make a big difference.

1. Open **Edit ▸ Preferences… ▸ Stems**. Under **Stem separation method**,
   look for **Recommended**. If you have more than one GPU, check the
   names beside **Detected:** too. The methods you see depend on your
   version of Windows, your graphics hardware and its driver.
2. Click **Install** beside the method if needed. Wait until you can
   select it. Installing a method doesn't replace your graphics driver.
3. Select the method, leave **GPU pace** at **Full** for speed and click
   **Save**. The example shows **Intel OpenVINO**.

![Stem separation method with Intel OpenVINO selected and GPU pace set to Full](/2.1/images/stems-provider.png)

If other apps feel slow, move **GPU pace** to **Moderate** or **Gentle**.
Separation takes longer, but the sound quality stays the same. To change
the quality, use **Quality** in **Separate Stems** instead.

<GuideVideo video="preferences" :start="403" label="Choose a separation method, GPU pace and cleanup settings" />

### How much time can a GPU save?

On a laptop with an NVIDIA graphics card, a **3:58 song** took **1:11**
to split into four stems with Windows ML, compared with **15:32** on the
same laptop's CPU. On a laptop with integrated Intel graphics, choosing
**Intel OpenVINO** rather than **DirectML** saved more than seven minutes.

| GPU and Windows ML method | Windows ML | DirectML | CPU | Speed vs CPU |
| --- | ---: | ---: | ---: | ---: |
| GeForce RTX 5070 Ti Laptop · **NVIDIA TensorRT RTX** | 1:11 | 1:33 | 15:32 | 13.1× |
| Arc 140T · **Intel OpenVINO** | 1:28 | 8:54 | 15:19 | 10.4× |
| Radeon 8060S · **AMD HIP** | 2:06 | 3:23 | 7:50 | 3.7× |

Read across a row to compare methods on **one computer**. Times are
minutes and seconds. Each Windows ML method finished before the song
would have played through once.

The [published comparison](https://github.com/irarainey/silverdaw/blob/main/docs/stem-separation-baseline.md#four-stem-reference-runs)
used the same song on three Windows 11 PCs, with **Balanced** quality,
**Full** GPU pace and all cleanup off. Each time is one run, not an
average. The models were already downloaded and could start loading while
the parts were being chosen. Timing ran from the start of processing until
the stems were ready, before Silverdaw added them to the project.

### Which method should I use?

- **Whole songs:** try the method marked **Recommended** first. Your times
  will depend on your hardware and the parts you choose.
- **No Windows ML option:** try **DirectML**. It's built in, so there's
  no extra GPU download. If the list fails to load, click **Check Again**.
- **No compatible GPU:** use **CPU**. You can also choose it to leave
  your GPU free. Switching methods doesn't mean downloading the models again.
- **Short clips:** loading a model can take longer than processing the
  music. To compare methods, use the same clip, parts and quality each
  time and include the wait for the models to load.

## Choose a clip or a whole file

**Just a chorus or a drum break:** [trim or split the clip](/2.1/guide/timeline#moving-and-editing-clips)
on the timeline. Right-click it and choose **Transform ▸ Separate Stems**.
Each part goes into the **Library** and onto its own track, lined up with
the original clip. It keeps the clip's pitch, tempo matching and reverse
settings.

**The whole song:** right-click an imported song or sample in the
[Library](/2.1/guide/library) and choose **Separate Stems**. The parts go
into the Library without changing your arrangement. You can drag them onto
tracks later. This command isn't available on a Library stem.

![Separate Stems in the right-click menu for California Soul in the Library](/2.1/images/stems-menu.png)

## Pick the parts you want

With the default models, **Other** is what's left after Silverdaw removes
the vocals, drums and bass. You get the same **Other** stem whether you
tick it on its own or select all four parts. Both the vocal and rhythm
models are needed, even for **Other** alone.

For a **backing track without the voice**, tick **Drums**, **Bass** and
**Other**. Leave **Vocals** unticked. You'll get three separate stems:

- **From a timeline clip:** Silverdaw lines them up for you. Click **Mute**
  on the original track to hear just the backing.
- **From the Library:** drag each stem onto a separate track, starting at
  the same point on the timeline.

To save the backing as one audio file, [export a mixdown](/2.1/guide/export)
with only those three tracks playing.

1. Check the badge beside **Separate Stems**. It shows your chosen method.
2. Under **Stems to extract**, tick the parts you want. Silverdaw starts
   loading installed models as you choose. You don't have to wait for them
   to finish loading before clicking **Start**.
3. Choose **Balanced** for a mix of speed and quality. Try **Fast** to
   hear an idea quickly, or **Best** for the cleanest result if you can
   wait longer. Silverdaw remembers your choice.
4. Click **Start**. If you're missing a model, **Stem Separation Models**
   shows what you need and the download size. Click **Download** to continue.

![Separate Stems set to extract all four parts at Balanced quality with Intel OpenVINO](/2.1/images/stems-dialog.png)

## Follow the progress

**Separating Stems** shows a row for each part you selected. You may see
**Removing vocals from the mix…** even with **Vocals** unticked. Silverdaw
counts that work towards the parts you want without saving a vocal stem.
If you chose only **Other**, its row covers removing the voice, drums and
bass.

Silverdaw processes the music in short sections called *chunks*. **Drums**
and **Bass** share a count when you select both. If **Other** says
**No extra chunks**, Silverdaw can use the work it has already done to
produce that stem.

The time beside the song name is its length. The clock shows how long
you've waited, not how long is left. The badge shows the method in use.

![Separating Stems showing Intel OpenVINO, elapsed time and shared progress for drums and bass](/2.1/images/stems-progress.png)

When you separate a clip, stems can appear on the timeline as
they finish. **Cancel** stops the job but keeps completed stems. If you
close Silverdaw during separation, choose **Keep Separating** to continue
or **Cancel and Exit** to stop.

### If the GPU is unavailable

- If your saved Windows ML method isn't installed, Silverdaw lets you
  know when it switches to **DirectML**.
- If **Stem Separation Failed** says the GPU is unavailable or Windows ML
  couldn't load a model, click **OK**. Open **Edit ▸ Preferences… ▸ Stems**,
  choose **CPU** or **DirectML** if available, click **Save** and try again.
- If a GPU runs into trouble during separation, Silverdaw may retry a
  section, switch GPU methods or finish on the CPU. Hover over an amber
  badge to see what happened. If separation stops partway through, check
  the **Library** for completed stems before trying again.

## Listen to the result

**From the Library:** drag the vocal onto a track and try it over a
different beat. Here are all four parts of *California Soul*.

![California Soul in the Library with its vocal, drum, bass and other stems](/2.1/images/stems-results.png)

**From a timeline clip:** the vocal already has its own track. Once
you've heard it alone, turn **Solo** off and **Mute** the original track
so you don't hear the song twice.

You may hear a little of another instrument in a stem. Listen in the mix
as well as on its own before deciding whether to try a different setting.
You can [add effects](/2.1/guide/mixing) or
[slice a stem into loops](/2.1/guide/clip-editor#slicing-a-clip-into-loops)
like any other clip. Save the project to keep the stems alongside it.

<GuideVideo video="drumsAndBass" :start="159" label="Hear just the drums and bass" />

## Manage separation models

The two default models cover every combination of stems. If you start a
separation without a model you need, Silverdaw asks before downloading it
from [Hugging Face](https://huggingface.co/silverdaw).

| Parts selected | Models needed |
| --- | --- |
| **Vocals** alone | **Vocal model** (712 MB) |
| **Drums**, **Bass** or both | **Rhythm model** (162 MB) |
| **Vocals** plus **Drums**, **Bass** or both | Both models (874 MB) |
| Any selection that includes **Other**, even on its own | Both models (874 MB) |

If the vocal model is installed, Silverdaw uses it to remove the voice
before separating drums or bass. If it can't load, you can still get
**Drums** or **Bass** with just the rhythm model.

**Going offline?** Open **Edit ▸ Preferences… ▸ Stems** while connected.

1. If you want to use Windows ML, [install your GPU method](#speed-up-separation-with-your-gpu).
   **CPU** and **DirectML** need no extra installation.
2. Under **Separation models**, choose **Download Models (874 MB)** to get
   both default models on a fresh installation, or **Download Remaining Model**
   if you have one.
   If you already have a copy, click **Locate…** and choose its folder.
3. Check for **Installed** or **Located** beside each model you need.

![Separation models with the Vocal model and Rhythm model installed](/2.1/images/stems-models.png)

Leave **Always use the single alternate four-stem model** unticked.
It's normal for **Single alternate four-stem model** to show **Not installed**.
This separate 1.18 GB download is experimental, slower and can't use
Windows ML. If you turn it on, Silverdaw uses the **CPU** without changing
your saved Windows ML method. You can still select **DirectML**.

### Free up space

- If offered, **Download Smaller Model (162 MB)** saves 95 MB on the
  rhythm model. You can also tick **Download and use the smaller model
  (162 MB)** when choosing **Drums**, **Bass** or **Other**.
- Choose **Remove…** beside a complete or partial download, then confirm
  with **Remove**. This takes effect immediately. **Remove Download…**
  keeps a separate copy you chose with **Locate…**.

## Set cleanup for future separations

Under **Edit ▸ Preferences… ▸ Stems ▸ Cleanup after separation**, tick the
parts you want to tidy. Choose **Light**, **Medium** or **Strong** for each
and click **Save**. Try **Vocals** to reduce rumble between phrases or
**Drums** to sharpen the hits. These settings are separate from
**Remove Reverb & Echo**.

![Cleanup after separation with Medium selected for Vocals and separate controls for Drums, Bass and Other](/2.1/images/stems-cleanup.png)
