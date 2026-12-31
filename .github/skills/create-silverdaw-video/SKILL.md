---
name: create-silverdaw-video
description: Create, plan or batch-produce Silverdaw videos about any workflow or feature from a prompt or YAML brief, using real app footage, Gemini narration and subtitles.
---

# Create a Silverdaw video

Brief, YAML file or video names: $ARGUMENTS

1. Read the [production guide](../../../video/README.md),
   [videos.yaml](../../../video/videos.yaml) (or the specified queue) and
   the relevant guide pages. Resolve the goal, audience, release, source and
   requested outputs independently for each video. Use the source, action
   sequence, vocabulary and camera targets appropriate to that brief.
2. Check `gh release view -R irarainey/silverdaw --json tagName` and
   `docs\.vitepress\versions.ts`. Verify the actual workflow, UI text and
   observable results against the tagged application and its tests. Follow
   the repository review rules for new instructional material.
3. Give each production a descriptive, unique kebab-case key in `videos`.
   Store the prompt, `source.file` or `source.project`, and any overrides in
   YAML. Use a short title, plain English, a deliberate visual focus, smooth
   pans and restrained zoom. Present a specific song as a worked example:
   explain the general process and why these sections suit this recording.
   Check any narrated key and tempo against the actual Library badges.
   Give the title a moment before introducing the goal. Explain unfamiliar
   controls as they appear. Show real processing time or clearly disclose cuts.
   Keep spoken instructions out of listening cues.
   Prefer natural, steady delivery. Keep subtitles in the separate English
   SRT, not burned into the picture. Use on-screen labels for visual guidance.
   Inherit the configured voice unless asked otherwise. Never inspect or
   print `.env`, put keys in YAML or send media to a model.
   Gemini TTS is billable. Reuse cached lines, avoid speculative auditions
   and leave `allowRetakes` off unless the user authorises extra readings.
4. Check the registered directors in `video\production.mjs`. For supported
   actions use prompt planning, or pin `title` and `scenes` for exact direction.
   For a new feature, implement and register the missing reusable gestures or
   director before filming. Declare supported sources, actions, listening
   cues, targets and planning constraints. Use `prepare(app, page, dir, story)`
   on disposable copies; measure real control bounds and assert the outcome
   of each action. Never substitute simulated UI or unrelated playback.
5. Run `npm --prefix video run plan -- <slug> ...` from the root. Append
   `--config <path>` for a different queue. Review each generated
   `video\takes\<slug>\storyboard.json` against the brief and UI. Pin
   corrections in YAML, not the cache. Stop here for a planning-only request.
6. Run `npm --prefix video run make -- <slug> ...` with the same config.
   Omit names only for a requested full batch. Review the actual MP4 and
   English SRT under `video\out\<slug>` for framing, sync, pronunciation,
   playback, privacy and correct results. Compare the playhead with audible
   beats at playback starts and loop restarts, not just stream lengths.
   Report paths and failures per
   production. If Gemini reaches quota, keep completed lines and report
   the command to resume only the affected jobs. Do not publish, commit or
   add generated assets to Git.
