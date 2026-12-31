---
name: edit-silverdaw-video
description: Edit any Silverdaw video or batch from prompt notes or YAML changes to workflows, sources, camera, pacing, narration, captions or app sound. Reuse approved footage where possible.
---

# Edit a Silverdaw video

Apply these edit notes: $ARGUMENTS

1. Identify the requested productions in [videos.yaml](../../../video/videos.yaml)
   or the supplied queue. Read the [production guide](../../../video/README.md),
   each matching director and its
   `video\takes\<slug>\storyboard.json` and `latest.json` when present.
   Map timecodes using `video\out\<slug>\<slug>.en.srt` and the recorded
   marks. Preserve the source, prior takes, unrelated edits and other videos.
   Gemini TTS is billable. Reuse cached lines, try local timing fixes first
   and never clear the cache or enable paid retakes without authorisation.
   For approved WAVs, pass `--files <folder>` to `make`, `render` or
   `narrate`. Check cue numbers and text before reuse.
2. Record lasting changes in YAML. For precise edits to a generated plan,
   pin its title and scenes there first. Use per-video overrides unless the
   user requests new defaults. Check changed claims and UI labels against the
   released app and follow repository review rules. Use measured targets,
   `focus`, `zoom`, `panMs`, `label` and `hold` to keep cause and effect
   visible. Never assume a particular song, feature, voice or action name.
3. Choose the smallest operation below. Run from the root as
   `npm --prefix video run <operation> -- <slug>` with `--config <path>`
   for a custom queue. Pass multiple names for batch operations except `voice`.
   - `voice` with `gemini <voice> --sample` previews one line. Omit
     `--sample` for a separate comparison, or use `files <name>` for WAVs.
   - `narrate` replaces the approved reading from its SRT using YAML voice
     settings. Only use SRT-based edits when bracketed cues contain all app
     sound. Natural pacing adjusts spoken cue times; fixed pacing preserves
     them. Check that no narration overlaps listening time.
   - `render` reuses raw footage for existing camera targets, labels, titles
     and speech that fits the recorded slots.
   - `plan` then `make` for changed sources, release, gestures, timing or
     missing footage. Extend the registered director or add one for new
     functionality as in `/create-silverdaw-video`. Do not fake a missing shot.
4. Review changed scenes and neighbouring cuts, real sound, timing, private
   details and English subtitles. Compare visible playhead movement with the
   actual beats at playback starts and loop restarts. For a measured constant
   sound delay, adjust `audioAdvanceMs` and render again without revoicing.
   Report the local files under each
   `video\out\<slug>`. If a quota limit interrupts the edit, preserve the
   existing cut and cached speech. Report which operation to resume and
   which outputs are unchanged. Never print keys, commit, publish or discard
   unrelated assets.
