# Silverdaw Guide — repository instructions

## What this repository is

This repository produces the **user guide**, **tutorials** and **overview
videos** for **Silverdaw**, an open-source Digital Audio Workstation (DAW)
for remixing, mashups, and sample-driven music making. The written guide is a
[VitePress](https://vitepress.dev) site served from `docs.silverdaw.com`.
Videos are recorded locally in the released app for publication on YouTube.

The guide is **entirely, automatically generated** from the documentation and
source code of the Silverdaw application project, which lives in a separate
repository:

- Application repository: https://github.com/irarainey/silverdaw

The application repo is the **single source of truth** for both formats.
Keep instructions for producing videos in `video/`, not in the user-facing
guide under `docs/`.

## Core rules for creating or updating content

These rules are mandatory. Follow every one of them whenever you generate or
edit guide content.

1. **Never guess or hallucinate.** Only document real features and
   functionality that are present in the application repo's documentation or
   code. If information is not found there, do not include it — leave it out or
   mark the section as not yet available.
2. **Audience is non-technical end users.** The guide is for people using
   Silverdaw, not for developers of Silverdaw. Its sole purpose is to help users
   operate the application as efficiently as possible. Do not include
   developer-, build-, or contribution-oriented material.
3. **Write clearly, simply, and concisely.** Assume readers are not audio
   experts, professional producers, or DJs. Explain audio concepts in plain
   language — but do not "dumb down" or omit important detail. Clear, not
   condescending.
4. **Organise logically.** Group related features and functionality into
   coherent sections so users can find things by task, not by internal code
   structure.
5. **Include a very simple quick start guide.** It assumes the user has already
   installed the application, and walks through a minimal end-to-end remix:
   importing at least one source track, cutting it into loops, and applying some
   effects. Keep it short and achievable for a first-time user.
6. **Rubberduck all thinking and structure with two other models.** Before
   finalising new content or a structural change, validate the reasoning and
   outline with two additional models to confirm it is factually correct and
   clear. Reconcile any disagreement against the application repo (the source of
   truth) before publishing.
7. **Match the UI exactly.** Any reference to a menu, button, tab, panel, or
   label must use text that matches the application's UI verbatim (including
   capitalisation and wording). Verify wording against the application code or
   docs — never paraphrase UI text.
8. **Assume nothing is permanent.** Features, wording, and workflows change. When
   editing, re-check the **entire** guide for stale content — outdated
   instructions, renamed UI elements, removed features, and broken cross-links —
   not just the page you are touching.
9. **Track the released application version.** The guide must correspond to the
   current released version of the Silverdaw application. Check the application
   repo's releases. If there is no current release, start at version `1.0.0`.
   Make the version the guide targets explicit and keep it in sync.
10. **Document the present only.** The guide describes Silverdaw exactly as it is
   in the current released version. Never mention feature migrations, upgrade or
   migration paths, deprecated behaviour, removed or renamed features, "what's
   new", changelogs, or how things "used to" work. If a feature no longer
   exists, delete every trace of it rather than explaining that it changed.
   Write as though the current version is the only version that has ever
   existed.

## Sourcing and verification workflow

When generating or updating content, follow this order:

1. Read the current guide to understand existing structure and version.
2. Pull the latest documentation and relevant code from the application repo
   (https://github.com/irarainey/silverdaw) and confirm the released version.
3. Draft or update content using **only** what is supported by that source.
4. Verify all UI text (menus, buttons, labels) against the application.
5. Rubberduck the structure and key claims with two other models.
6. Sweep the whole guide for stale content and broken links, removing any
   reference to removed, renamed, or migrated features so only current
   functionality remains.
7. Build with `npm run docs:build` to catch dead links and errors before
   publishing.

## Video production

- Follow [the production guide](../video/README.md) and the
  [creation](skills/create-silverdaw-video/SKILL.md) or
  [editing](skills/edit-silverdaw-video/SKILL.md) skill. Use
  [videos.yaml](../video/videos.yaml) unless the user supplies another queue.
- Check each brief, storyboard, UI label and narrated claim against the
  requested release. Treat generated plans as drafts for review. Record real
  app actions and playback, using isolated profiles and copies of source media
  or projects. Do not substitute screenshots for live footage.
- Scope commands to the requested video names unless the user requests the
  full queue. Reuse footage for edits when appropriate. Review the picture,
  narration, app audio and English subtitles together before delivery.
- Keep credentials, source media, takes and exports local and out of Git.
  Do not print `.env` or put secrets in prompts. Report the files under
  `video/out/<name>/`. The site deployment does not publish videos.

## Related instructions

- Markdown/VitePress authoring conventions for pages under `docs/` are defined
  in `.github/instructions/markdown.instructions.md`.

## Git workflow

Never create a Git commit after changing files. Leave all changes uncommitted for
the user to review and commit.
