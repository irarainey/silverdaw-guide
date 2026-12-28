# Offline stem separation

Want the voice from one song and the drums from another? Silverdaw can
split a finished recording into four parts, called **stems**: **Vocals**,
**Drums**, **Bass** and **Other** (everything left in the mix).

**Your song stays on your computer.** You need an internet connection to
download the [models](#manage-separation-models) that recognise each part
and to install an optional GPU method. Once you have what you need, you can
separate songs offline. Your original file stays untouched.

## Try it with one song

1. Open [Silverdaw](/2.0/guide/installation), choose **New Project** and
   drag a song from File Explorer onto the timeline.
2. [Trim the clip](/2.0/guide/timeline#moving-and-editing-clips) to a
   chorus. Right-click it and choose **Transform ▸ Separate Stems**.
3. Tick **Vocals** and click **Start**. If prompted, click **Download**.
4. Click **Solo** on the new vocal track and press <kbd>Space</kbd>.
   You'll hear the voice without the original mix playing underneath.

![Vocals selected with the optional Remove Reverb & Echo setting turned on](/2.0/images/stems-vocal.png)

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

![Stem separation method with Intel OpenVINO selected and GPU pace set to Full](/2.0/images/stems-provider.png)

If other apps feel slow, move **GPU pace** to **Moderate** or **Gentle**.
Separation takes longer, but the sound quality stays the same. To change
the quality, use **Quality** in **Separate Stems** instead.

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

The [Silverdaw 2.0.0 benchmarks](https://github.com/irarainey/silverdaw/blob/09d8232e37a33be7ed6ed86c7aab7abbeb49f09e/docs/stem-separation-baseline.md#four-stem-reference-runs)
used the same song on three Windows 11 PCs, with **Balanced** quality,
**Full** GPU pace and all cleanup off. Each time is one run, not an
average. The models were already downloaded and could start loading while
the parts were being chosen. Timing ran from the start of processing until
the stems were ready, before Silverdaw added them to the project.

### Which method should I use?

- **Whole songs:** try the recommended Windows ML method first. It beat
  both alternatives on each test PC. Your times will depend on your
  hardware and the parts you choose.
- **No Windows ML option:** try **DirectML**. It's built in, so there's
  no extra GPU download. If the list fails to load, click **Check Again**.
- **No compatible GPU:** use **CPU**. You can also choose it to leave
  your GPU free. Switching methods doesn't mean downloading the models again.
- **Short clips:** loading a model can take longer than processing the
  music. To compare methods, use the same clip, parts and quality each
  time and include the wait for the models to load.

## Choose a clip or a whole file

**Just a chorus or a drum break:** [trim or split the clip](/2.0/guide/timeline#moving-and-editing-clips)
on the timeline. Right-click it and choose **Transform ▸ Separate Stems**.
Each part goes into the **Library** and onto its own track, lined up with
the original clip. It keeps the clip's pitch, tempo matching and reverse
settings.

**The whole song:** right-click an imported song or sample in the
[Library](/2.0/guide/library) and choose **Separate Stems**. The parts go
into the Library without changing your arrangement. You can drag them onto
tracks later. This command isn't available on a Library stem.

![Separate Stems in the right-click menu for California Soul in the Library](/2.0/images/stems-menu.png)

## Pick the parts you want

1. Check the badge beside **Separate Stems**. It shows your chosen method.
2. Under **Stems to extract**, tick the parts you want. To get the whole
   backing without the voice, select all four and use **Drums**, **Bass**
   and **Other** together.
3. Choose **Balanced** for a mix of speed and quality. Try **Fast** to
   hear an idea quickly, or **Best** for the cleanest result if you can
   wait longer. Silverdaw remembers your choice.
4. Click **Start**. If you're missing a model, **Stem Separation Models**
   shows what you need and the download size. Click **Download** to continue.

![Separate Stems set to extract all four parts at Balanced quality with Intel OpenVINO](/2.0/images/stems-dialog.png)

## Follow the progress

**Separating Stems** shows the method actually doing the work. The time
beside the song name is its length. The clock shows how long you've waited,
not how long is left. Silverdaw processes the music in short sections
called *chunks*. Drums and bass share the same pass, so their counts
can move together.

![Separating Stems showing Intel OpenVINO, elapsed time and shared progress for drums and bass](/2.0/images/stems-progress.png)

When you separate a clip, stems can appear on the timeline as
they finish. **Cancel** stops the job but keeps completed stems. If you
close Silverdaw during separation, choose **Keep Separating** to continue
or **Cancel and Exit** to stop.

If a GPU runs into trouble, Silverdaw may retry a section, switch GPU
methods or finish on the CPU. Hover over an amber badge to see what
happened. If **Stem Separation Failed** appears, read the details before
clicking **OK**. Check the Library before trying again.

## Listen to the result

**From the Library:** drag the vocal onto a track and try it over a
different beat. Here are all four parts of *California Soul*.

![California Soul in the Library with its vocal, drum, bass and other stems](/2.0/images/stems-results.png)

**From a timeline clip:** the vocal already has its own track. Once
you've heard it alone, turn **Solo** off and **Mute** the original track
so you don't hear the song twice.

You may hear a little of another instrument in a stem. Listen in the mix
as well as on its own before deciding whether to try a different setting.
You can [add effects](/2.0/guide/mixing) or
[slice a stem into loops](/2.0/guide/clip-editor#slicing-a-clip-into-loops)
like any other clip. Save the project to keep the stems alongside it.

## Manage separation models

**Going offline?** Open **Edit ▸ Preferences… ▸ Stems** while connected.

1. If you want to use Windows ML, [install your GPU method](#speed-up-separation-with-your-gpu).
   **CPU** and **DirectML** need no extra installation.
2. Under **Separation models**, choose **Download Models (874 MB)** to get
   both main models on a fresh installation, or **Download Remaining Model**
   if you have one.
3. If you need **Other** on its own or have **Always use the backup model**
   turned on, start that separation while online. The backup download is
   offered in **Separate Stems**, not with the two main models.
4. Check for **Installed** or **Located** beside each model you need.

![Separation models with the two main models installed and controls to locate or remove a model](/2.0/images/stems-models.png)

| What you want | What to download |
| --- | --- |
| The voice | **Vocal model** (712 MB) |
| Drums, bass or both | **Drums and bass model** (162 MB) |
| All four stems | Both main models (874 MB). Silverdaw subtracts the voice, drums and bass to get **Other**. |
| **Other** without all four selected | **Backup model** (1.18 GB) plus the models for any other parts you tick |

If the vocal model is installed, Silverdaw can remove the voice before
separating drums or bass. You don't need to download it just for those
parts. **Always use the backup model** uses the backup for every part,
with lower separation quality.

Silverdaw downloads models from [Hugging Face](https://huggingface.co/silverdaw).
If you already have a copy, click **Locate…** and choose its folder.
Silverdaw starts loading installed models as you pick parts. You can click
**Start** straight away.

### Free up space

- If offered, **Download Smaller Model** saves 95 MB on the drums and bass
  model. You can also tick **Download and use the smaller model** when
  choosing drums or bass.
- Choose **Remove…** beside a complete or partial download, then confirm
  with **Remove**. This takes effect immediately. **Remove Download…**
  keeps a separate copy you chose with **Locate…**.
- **Clear AMD Cache…**, when shown, frees the space listed beside it
  without removing the model. Your existing stems stay intact.

## Set cleanup for future separations

Under **Edit ▸ Preferences… ▸ Stems ▸ Cleanup after separation**, tick the
parts you want to tidy. Choose **Light**, **Medium** or **Strong** for each
and click **Save**. Try **Vocals** to reduce rumble between phrases or
**Drums** to sharpen the hits. These settings are separate from
**Remove Reverb & Echo**.

![Cleanup after separation with Medium selected for Vocals and separate controls for Drums, Bass and Other](/2.0/images/stems-cleanup.png)
