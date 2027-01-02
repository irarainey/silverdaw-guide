# Projects

A **project** keeps the mix you're working on: its tracks, clips, effects, and
settings. Save it when you want to return and keep editing; export a mixdown
when you want an audio file to listen to or share.

## Creating and opening projects

From the **File** menu (or the startup screen) you can:

- **New Project** (<kbd>Ctrl</kbd>+<kbd>N</kbd>) — start a fresh, empty project.
- **Open Project…** (<kbd>Ctrl</kbd>+<kbd>O</kbd>) — open a project you saved
  before.
- **Recent Projects** — reopen a project you worked on recently, or clear the
  list with **Clear Recent Projects**.

## Saving

- **Save** (<kbd>Ctrl</kbd>+<kbd>S</kbd>) — save your changes.
- **Save As…** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>) — save a copy
  under a new name.

To rename the current project, double-click its name in the title bar or click
the pencil beside it.

Want to try a different arrangement without losing this one? Use **Save As…**
and give the copy a different name.

## Project properties

Open **File ▸ Project Properties…** to view and set details for the current
project:

<GuideVideo video="preferences" :start="537" label="Explore tempo, duration and audio settings for one project" />

![The Project Properties dialog](/2.1/images/project-properties.png)

- **Project name** — the name of the project.
- **Tempo (BPM)** — the project's tempo, which the grid, metronome, and
  tempo-matching all follow. Change it whenever you like: your arrangement is
  retimed to stay in time. See
  [Changing the project tempo](/2.1/guide/timeline#changing-the-project-tempo).
- **Project duration** — the overall length, entered as `mm:ss` or `h:mm:ss`.
  New projects start at 5 minutes; adding a first clip that runs longer
  automatically extends the project to fit the whole clip.
- **Sample rate** — the audio rate for the project (44.1 or 48 kHz). If an
  imported file differs, choose whether to convert it to the project's rate or
  switch the project to the file's supported rate.
- **Bar counter start** — the number the first bar is labelled with. This starts
  at 1 by default, and can be set to 0 or lower to leave lead-in bars before bar
  one (handy for clips with a silent intro).
- **Audio output device** and **Audio output driver** — an optional output device
  just for this project, applied every time it loads. Choosing **Use Application
  Settings** clears the override so the global
  **Preferences… ▸ Audio ▸ Output device** is used instead.
  If the project's device isn't connected when it opens, Silverdaw falls back to
  the default available device and shows **Saved Audio Output Device Not
  Available**.
  The saved project setting stays unchanged, so it can be used again when that
  device is available.

## Portable projects

Keep the whole project folder together when moving or backing up your work.
Silverdaw stores generated stems, samples, and recordings beside the project
file, not inside it.

Original imported audio is separate. Moving the project folder does not collect
those source files for you: they must still be available at the same location,
or you'll need to relink them.

You can also copy generated stems, samples, and recordings from another saved project with
**File ▸ Import from Project…**. See
[Importing from another project](/2.1/guide/library#importing-from-another-project).

## Relinking moved files

When you open a project, **Missing Audio Files** lists any audio Silverdaw can't
find. Each row shows the old path and how many timeline clips use that file.
A file can appear here even if it's only in the Library.

![Missing Audio Files showing the old location of California Soul and the Locate file… button](/2.1/images/missing-audio-files.png)

Click **Locate file…** beside a missing file and select it in its new location.
Repeat for each row. The dialog closes when all the files are found. Save the
project to remember the new paths.

If you choose **Close** instead, you can right-click an affected timeline clip
and choose **Relink** later.

## Autosave and crash recovery

With **Auto-save projects in the background** enabled in
[Project preferences](/2.1/guide/preferences#project), Silverdaw keeps
snapshots of unsaved work. If a snapshot fails, the last successful one is
still available.

<GuideVideo video="preferences" :start="150" label="Set default folders, autosave and file cleanup" />

If **Recover Unsaved Work** appears at startup, check the project name and
autosave time:

- **Restore** opens the snapshot. Check the arrangement, then use **Save** to
  keep it. Opening the snapshot doesn't overwrite the original project.
- **Skip for Now** leaves the snapshot available for later.
- **Discard** deletes the recovery copy. Choose this only if you're sure you
  don't need those edits.

If you choose **Don't Save** when closing a project and Silverdaw can't remove
the autosave, the project stays open. You can still save your work.

## Undo and redo

Moved the wrong clip or changed your mind about an effect? Use **Edit ▸ Undo**
(<kbd>Ctrl</kbd>+<kbd>Z</kbd>) to step back, and **Edit ▸ Redo**
(<kbd>Ctrl</kbd>+<kbd>Y</kbd>) to put the change back.

Not every action is undoable. In particular, deleting generated files with
**Clean up project files on remove** cannot be reversed. See
[Preferences](/2.1/guide/preferences#project) before enabling it.
