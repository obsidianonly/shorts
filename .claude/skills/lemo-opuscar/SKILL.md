---
name: lemo-opuscar
description: Make a film in code with the Lemo-Opuscar library (github.com/lemomo-ai/lemo-opuscar) - choose one of its visual styles for a video, list the styles, or make the body film of this channel's weekly 10-minute long video. Use when the user types /lemo-opuscar or /lemo-opusca, asks which video styles there are, or asks for a long video / explainer film in a lemo style.
---

# Lemo-Opuscar (project skill)

The marketplace plugin `lemo-opuscar@lemolab` is enabled in `.claude/settings.json`, but cloud sessions do not install
marketplace plugins, so this project skill stands in for it. The styles, guides and render tools live in the library.

1. **Get the library** (once per session): if `~/lemo-opuscar` is missing, run
   `git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar`. Then run the library's own setup
   script: `sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh` (prints `LIB=<path>`), and start
   `sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh deps` in the background (a few minutes).
   The CI workflows pin a library commit (`.github/workflows/long-render.yml`); check out the same commit when the
   film must render in CI exactly as it does here.
2. **Follow the library**: read `$LIB/AGENTS.md`, `$LIB/DIRECTOR.md` and `$LIB/styles/README.md`, then the
   chosen style's `STYLE.md`. Prefer 2D-canvas styles; never a ✦ style (needs an image generator we do not have).
   Library files in pages use absolute URLs (`/core/lib.js`); the film folder is served at `/@film/`; run tools from
   `$LIB` with the film's absolute path (`cd "$LIB" && node core/render/still.mjs "<film>" 1.5 3`).
3. **This channel's long videos**: the body film lives in `longform/episodes/<date>-<slug>/film/`. Read
   `longform/README.md` (contracts, word-synced beats, cue check) and `longform/WEEKLY.md` (the weekly flow) first;
   they override the library where they differ (no LemoLab sign-off, Thai narration from Gemini, not the library TTS).

Talk to the owner in simple Thai (not a developer).
