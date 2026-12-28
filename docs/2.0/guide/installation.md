# Installation

Use the **Microsoft Store** for automatic updates, the **digitally signed
Windows installer** to install without the Store, or the **portable ZIP** to
try Silverdaw without installing it.

## Before you start

- **Operating system:** Windows 10 (version 1809 or later) or Windows 11, 64-bit.
- **Disk space:** room for the application, plus your projects and audio files.
- **Graphics processor (optional):** the CPU works on its own. A compatible
  GPU, including some built-in laptop graphics, can
  [speed up stem separation with Windows ML](/2.0/guide/stems#speed-up-separation-with-your-gpu).
- **Internet connection for downloads:** to separate songs offline,
  [get the models you need](/2.0/guide/stems#manage-separation-models) first.
  The two main models take 874 MB together and can separate all four parts
  in one go. Only install a Windows ML method if you want to use it.
- **MIDI DJ controller (optional):** connect a supported controller after
  installation, then set it up in [MIDI Controllers](/2.0/guide/midi-controllers).

## Getting Silverdaw

Both the Store and the installer add Silverdaw to the Start menu and let you
open `.silverdaw` projects from File Explorer. If Windows asks which app to
use, choose **Silverdaw**. You can uninstall either from **Settings ▸ Apps**.

### From the Microsoft Store (recommended)

Open [Silverdaw in the Microsoft Store](https://apps.microsoft.com/detail/9N8T25L0462F)
and select **Install**. The Store handles updates unless you turn them off.

### Signed Windows installer

1. Find version **2.0.0** on the [Silverdaw releases page](https://github.com/irarainey/silverdaw/releases)
   and download `Silverdaw-2.0.0-setup.exe`.
2. Double-click the file. Setup installs Silverdaw for your Windows account
   only. Don't choose **Run as administrator**.
3. Follow the prompts. You can add a desktop shortcut and choose whether to
   launch Silverdaw when Setup finishes.

Updates are manual. To repair or uninstall this copy, run the same installer
again. On **Repair or remove Silverdaw**, choose **Repair Silverdaw** to
restore missing or damaged application files, or **Remove Silverdaw** to open
the uninstaller for confirmation. Both keep your projects and preferences.

### Portable ZIP

Find version **2.0.0** on the [Silverdaw releases page](https://github.com/irarainey/silverdaw/releases)
and download `Silverdaw-2.0.0.zip`.
Extract the entire ZIP to a folder you can write to, then run `Silverdaw.exe`
from that folder. The executable files inside the ZIP are digitally signed.

The portable copy doesn't add a Start menu entry, register project files with
Windows or update itself. Before deleting the extracted folder, move any
projects you saved there somewhere safe.

## First launch

When Silverdaw opens, you are greeted by the startup screen, which invites you to
*"Start a new project or open an existing one."* From here you can:

- **New Project** — begin a fresh, empty project.
- **Open Project…** — open a project you saved earlier.
- **Recent Projects** — appears after you have opened projects, letting you jump
  back into them.

![Silverdaw's startup screen with New Project and Open Project…](/2.0/images/startup.png)

Once the timeline opens, you're ready to make some sound. Follow the
[Quick Start](/2.0/guide/quick-start) with one audio file, or take the
[window tour](/2.0/guide/the-window) if you'd rather get your bearings first.

> If you do not hear anything when you press play, check that the right audio
> output is selected. See [Choosing your audio output](/2.0/guide/the-window#choosing-your-audio-output).

## Letting Silverdaw use your microphone

You only need this if you intend to [record audio](/2.0/guide/recording).

If the input meter stays still or a take is silent, Windows may have blocked
the microphone without showing a prompt. In **Settings**, open **Privacy &
security ▸ Microphone** (on Windows 10, **Privacy ▸ Microphone**).

Allow microphone access for the device and for apps. If **Silverdaw** has its
own switch, turn it on. If you used the installer or the portable ZIP, allow
microphone access for desktop apps; Silverdaw may not be listed by name.
Then reopen **Record Audio**.
