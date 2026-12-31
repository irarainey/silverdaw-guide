# Silverdaw Guide

The user guide and [video production workflow](video/README.md) for
[Silverdaw](https://www.silverdaw.com), an open-source Digital Audio Workstation
(DAW) for remixing, mashups, and sample-based music.

The written guide is built with [VitePress](https://vitepress.dev) and published
to GitHub Pages at **https://docs.silverdaw.com**. Tutorials and overview videos
are recorded locally in the released app for publication on YouTube.

## Purpose

The written guide and videos help people use Silverdaw, from installing it
and getting started to the day-to-day tasks of making music.

A few things to know about this guide:

- **It is for users, not developers.** The content focuses on how to operate the
  application, not on how to build or contribute to it.
- **It describes the current released version.** The guide reflects Silverdaw as
  it is today, so readers can trust that what they see matches the application.
- **The application is the source of truth.** The guide is derived from
  Silverdaw's own documentation and behaviour; when in doubt, the application
  itself is authoritative.

## Local development

```bash
npm install
npm run docs:dev      # start the dev server
npm run docs:build    # build the production site to docs/.vitepress/dist
npm run docs:preview  # preview the production build locally
```

## Guide screenshots

On Windows, run `npm run screenshots` to regenerate every scene in both app
themes. Each pass uses a fresh profile and temporary copy of California
Mashup, including a real stem separation with Intel OpenVINO.
See the [capture-guide-screenshots skill](.github/skills/capture-guide-screenshots/SKILL.md)
for prerequisites, pacing, and how to add a scene. No agent is required.

## Video production

Start with the [production guide](video/README.md) for Windows setup, the
Gemini API key and source media. Define each video in [videos.yaml](video/videos.yaml)
with a prompt and an audio file or Silverdaw project. Use a generated shot
list or specify the exact actions, framing, narration and listening breaks.
The recorder captures live app footage and playback. Gemini **Despina**
provides British English narration by default.

```powershell
# From the repository root, after video setup:
npm --prefix video run plan                    # review storyboards before filming
npm --prefix video run make -- stem-separate-two-bar-loop
npm --prefix video run make                    # record the whole queue
```

For prompt-driven production, use the
[create-silverdaw-video](.github/skills/create-silverdaw-video/SKILL.md) and
[edit-silverdaw-video](.github/skills/edit-silverdaw-video/SKILL.md) skills.
The [editing commands](video/README.md#change-a-finished-video) can reuse a
take or replace narration without recording again. Review the MP4 and timed
English SRT in `video\out\<name>` before uploading. Source media, recordings,
exports and API keys stay out of Git.

## Project layout

- `docs/` - documentation content (Markdown), organised by version
- `docs/<major.minor>/guide/` - the guide pages for a release series
- `docs/.vitepress/versions.ts` - the version manifest (source of truth)
- `docs/.vitepress/config.ts` - site configuration; builds the nav and per-version
  sidebar from the manifest
- `docs/.vitepress/theme/` - custom theme: the version switcher and the
  default-version redirect
- `docs/public/<major.minor>/images/` - screenshots for a release series
- `docs/public/images/` - shared branding assets (logos) used across versions
- `video/` - video production guide, YAML queue, app automation and editing tools
- `.github/skills/` - workflows for screenshot capture and video creation and editing
- `.github/workflows/` - CI that builds and deploys the site

## Versioning

The guide is versioned by Silverdaw major and minor release. Patch releases only
contain bug fixes, so every patch in a release series shares one guide.

- **URL layout.** Every version lives under its own numbered path, e.g.
  `docs.silverdaw.com/1.4/guide/introduction`. Each version is a
  self-contained copy with its own screenshots, so its pages never navigate the
  reader into a different version.
- **Version labels.** The version switcher uses patch-series labels such as
  `1.4.x`, while links use the canonical `1.4` URL segment.
- **Legacy URLs.** Previous patch-specific links, such as
  `docs.silverdaw.com/1.4.2/guide/introduction`, redirect to their canonical
  major/minor paths.
- **Default version.** The version listed as `latestVersion` in
  `docs/.vitepress/versions.ts` is the default. The landing page and top
  navigation point at it, and any visitor who arrives on an unversioned or
  missing doc path (e.g. an old `/guide/…` link) is redirected to it.
- **Switching versions.** The version switcher in the top navigation moves the
  reader to the same page in another version, falling back to that version's
  introduction if the page does not exist there.
- **Search.** Only the latest version is indexed, so search results are not
  polluted with duplicate hits from archived versions.

### Adding a new version

The generation pipeline handles this for each new major or minor application
release. Patch releases continue to use the existing guide:

1. Write the new version's pages to `docs/<major.minor>/guide/` using
   root-absolute links prefixed with the major/minor version, e.g.
   `[Export](/1.4/guide/export)`.
2. From 2.0 onwards, put dark screenshots in `docs/public/<major.minor>/images/`
   and their light counterparts in its `light/` subdirectory with identical
   filenames. Reference each scene once, e.g. `/2.0/images/export-dialog.png`.
   The guide selects the matching image for its theme. Logos stay shared in
   `docs/public/images/`.
3. Prepend the version to `versions` and update `latestVersion` in
   `docs/.vitepress/versions.ts`.
4. Update the hero action links in `docs/index.md` to the new version.
5. Run `npm run docs:build` to verify there are no dead links.

Older release-series directories are frozen after the next minor release.

## Deployment

Every push to `main` triggers a GitHub Actions workflow that builds the site and
publishes it to GitHub Pages, served from the custom domain `docs.silverdaw.com`.
This workflow does not record or upload videos. Publish approved videos and
their subtitles separately using the [YouTube checklist](video/README.md#review-and-publish).

## License

This guide is released under the [GNU Affero General Public License v3.0](LICENSE),
the same license as the [Silverdaw application](https://github.com/irarainey/silverdaw).
