# Browsing Files

Looking for the right vocal, loop, or song? Open **Files** in the bottom panel
to browse your audio folders and listen before bringing anything into the mix.

Think of **Files** as your collection on disk and **Library** as the material
you've chosen for this project. Listening in Files doesn't import anything.

## Adding a folder

The Files tab starts empty, with the hint *"No folders added yet. Use the folder
button to add one."*

Click the folder button in the narrow strip on the left (**Add a folder to the
file browser**) and choose a folder — your music collection, a folder of samples,
a downloads folder, anything you like. Silverdaw reads only the folders you pick
here, and it remembers them, so they are waiting for you the next time you open
the app.

You can add as many folders as you want. Each one appears as a top-level folder
in the list, with everything inside it nested underneath.

![The Music folder expanded in Files, with a track's title, artist, album, file type, and length](/2.0/images/files-browser.png)

### While a folder is being read

The first time you add a folder, Silverdaw reads through it to find audio and
track details. A large collection may take a little time. The folder shows a
spinner and a running count such as **Indexing… 1,200 files**; you can start
browsing as the rows appear. Once it has everything listed, the label changes
to **Indexing… 240 of 1,200** while each track's details are read. After
that first read, Silverdaw reuses its saved index when you reopen the folder,
including after restarting the application.

## Finding your way around

Click a folder to open or close it. Only audio Silverdaw can play is listed —
WAV, AIFF (`.aif` or `.aiff`), FLAC, MP3 and M4A files.

Each file is listed with:

- its **cover art** (hover the small thumbnail to see a larger preview),
- its **title** — the name stored in the file where there is one, otherwise the
  file name,
- its **artist** and **album**,
- **Genre** and **My Tags** (hover over the row to see the full lists),
- its **Key** and **BPM** when you've analysed it,
- its **type** (the file format, such as `MP3`),
- the **position** it is playing from, while you are listening to it, and
- its **length**.

Drag the right edge of a heading to resize a column. Double-click the
divider to restore automatic sizing. **Files** remembers your widths.

### Using the keyboard

The list can be driven entirely from the keyboard:

| Action | Key |
| --- | --- |
| Move up and down the list | <kbd>↑</kbd> / <kbd>↓</kbd> |
| Extend the file selection | <kbd>Shift</kbd>+<kbd>↑</kbd> / <kbd>↓</kbd> |
| Select all files in the current list | <kbd>Ctrl</kbd>+<kbd>A</kbd> |
| Open or close a folder / play or pause a file | <kbd>Enter</kbd> |
| Remove the selected folder you added | <kbd>Delete</kbd> |

The arrow keys also work from the **Filter files** field, so you can search and
then step straight into the results without reaching for the mouse.

## Detect tempo and key before importing

Looking for a song that will fit your beat? **BPM** means beats per minute,
the speed of the music. **Key** describes which notes sound at home together.
You can check both in the background without adding anything to the project.

- **One file:** right-click it and choose **Detect BPM and Key**.
- **Several files:** <kbd>Ctrl</kbd>-click individual rows, or click the first
  file and <kbd>Shift</kbd>-click the last in a range. Right-click a selected
  row and choose **Detect BPM and Key**.
- **A whole folder:** right-click the folder and choose **Detect BPM and Key**.
  The count includes files in closed subfolders, **even if a filter hides
  them**. To analyse just the matches, select the files in the filtered
  list instead.

![The file menu with Detect BPM and Key above Import into Library](/2.0/images/files-detect.png)

The folder shows progress even when closed. Rows move from **Queued** to
**Analysing…**. You can switch tabs or projects while the work continues.
Silverdaw slows down analysis during playback and waits to start more files
while you're recording, exporting or separating stems.

- Blank fields mean there's no result yet. **Unknown** means detection
  finished but couldn't identify that value. A `~` before a BPM means the
  tempo varies and the number is an average.
- If a file still fails after automatic retries, click **Retry Analysis** on
  its row. To retry just the failures in a folder, right-click the folder
  and choose **Retry Failed Files**.

Silverdaw saves the results on your computer. When you import the same
unchanged file, even in another project, the Library can reuse its tempo,
beat positions and key. [Manual tempo corrections](/2.0/guide/library#correcting-a-tempo)
stay in the project. To check one imported file afresh, right-click it in
the **Library** and choose **Reanalyse File**. To remove shared results for
all folders, see [Clear saved analysis](/2.0/guide/preferences#clear-saved-analysis).

## Organise songs with tags

Select one or more files, right-click a selected row and choose **Edit Tags…**.
You can also use the tag button on the left. Under **My Tags**, type
`Vocal hook`, press <kbd>Enter</kbd>, then click **Apply**. You can find the
song by that tag in any project. Silverdaw doesn't change the audio file.

![Edit Tags with Vocal hook added under My Tags](/2.0/images/files-edit-tags.png)

Under **Genre**, pick a suggestion or type your own. **Replace Genres**
starts a fresh list for the selected files. **Use File Genre** brings back
the genre stored in each file. If a tag appears under **On some files**,
choose **Add to All** or **Remove from All** before you apply your edits.

To change a label across your collection, choose **Manage Tags…** on the
left toolbar. Pick
**Genre** or **My Tags**, select the label and type a new name. Check the
file count before clicking **Rename**. If the name already exists, **Merge**
combines the two labels. These changes include files in unavailable folders.

![Manage Tags showing a proposed rename from Vocal hook to Vocal phrase](/2.0/images/files-manage-tags.png)

Use **Undo** in **Files** to reverse your last tag change, even if the file
has disappeared from the filtered list. This is separate from project undo.
It lasts until you change another tag or close Silverdaw.

Your tags and genre choices belong to the file at its current location.
They don't follow a file you move, rename or replace.

## Find a match with filters

Type at least three characters in **Filter files** to search track names,
file names and artists. Click **Clear filter** or press <kbd>Esc</kbd> in
the field to clear that text.

For a more precise search, try combining tempo and key:

1. Click **+ Filter**, choose **BPM** and **Between**, enter `90` and `100`
   and click **Add**. Both limits count.
2. Click **+ Filter** again and choose **Key**. Choose **Major keys**,
   **Minor keys** or **Equals** and a specific key, such as **C# major**.
   Click **Add**.

![A BPM range applied in Files and a second filter set to match the detected key](/2.0/images/files-filters.png)

To find a vocal that fits, add **My Tags**, choose **Any of**, tick
**Vocal hook** and click **Add**. For **Genre** and **My Tags**, use
**All of** to require every ticked label, **None of** to exclude them,
or **Is empty** to find files without a label.

You can also filter by **Track Name**, **Artist** or **File Name**. Each
file must match every filter and the search text. Click a filter to remove
it, or **Clear All** to clear the search and filters. This restores the
folders you had open and leaves the tags on your files alone.

::: tip Missing a song?
Tempo and key filters use saved results. They don't start detection or
match unknown values. Clear the filters and run **Detect BPM and Key** on
the folder, then try again.
:::

## Listening before you import

Click anywhere on a file's row to select it. To hear it through your audio
output, click its **Play** button, or double-click the row away from its
buttons. Click **Pause** to pause the audition, and **Back to start** to return
to the beginning. The row shows a running position while it plays.

The **Playing** strip and the row in the folder show the same file, not two
copies. You're hearing a preview; use **Import** when you want it in your
project.

![California Soul in the Playing strip and its folder, with playback position and Import controls](/2.0/images/files-audition.png)

Only one thing plays at a time, so auditioning a file stops project playback.

Use the strip to pause the preview even after scrolling or filtering the file
out of view. When you pause or the file ends, the strip reads **Nothing playing**.

Some formats have to be decoded before they can be played. The button briefly
reads **Preparing…** while that happens, then playback starts.

## Importing into the project

When you find something you want, click **Import** on its row. The file is
added to the project's [Library](/2.0/guide/library), ready to drag onto the
timeline. If it hasn't been analysed, Silverdaw checks it in the background.

You can also right-click a file for the same actions:

- **Play** / **Pause**
- **Back to Start**
- **Import into Library**

### Dragging straight onto the timeline

To skip a step, **drag a file's row from the Files tab onto the timeline**. The
file is imported into the Library and placed on the timeline in one action.

As you drag, a marker shows exactly where the audio will land — the same marker
you get when dragging from the Library. Drop it on an existing track to place it
there, or on the empty space below the tracks to get a new track for it.

## Keeping folders up to date

Right-click a folder for:

- **Refresh** — read the folder again to pick up files you have added, removed,
  or retagged since it was last read. This doesn't rerun tempo or key detection.
- **Remove Folder** — take the folder out of the Files tab. This is offered only
  on a folder you added yourself; folders inside it leave with it. Nothing is
  deleted from your disk, and any audio you already imported stays in your
  project.

If a folder cannot be read — an external drive that is unplugged, or a folder that
has been moved or deleted — it is marked **Unavailable** with a **Retry** button
beside it. Reconnect the drive and click **Retry**.

If Silverdaw skips subfolders, their parent shows a skipped count instead
of a partial file count. Hover over it to see which folders were missed.
You can still analyse individual files or fully scanned subfolders. Use
**Retry** to complete the scan before analysing the whole folder.
