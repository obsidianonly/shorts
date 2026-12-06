# Project notes for Claude

- Skills `grilling` and `grill-me` (from github.com/mattpocock/skills, MIT) live in `.claude/skills/`.
- The user is not a developer and works in Thai: when grilling, keep questions simple, explain jargon, and answer in Thai.
- Do not implement anything after a grilling session until the user confirms the shared understanding.
- Project: automated Thai YouTube Shorts about US stocks. Daily writer instructions are in `automation/ROUTINE.md`; setup guide for the owner is `SETUP.md` (Thai).
- Render locally for a quick look: `cd pipeline && python3 make_video.py ../episodes/_sample --silent` (needs ffmpeg + Playwright).
- Channel host character "น้องกราฟ" (chart-shaped green-tipped hair, round glasses, red ▲US hoodie): design source `assets/character/nong-graph.html` (SVG, 3 expressions: talk / happy / worried), preview `assets/character/nong-graph-sheet.png`. Approved by the owner. Animated in every video via `render/character.js` (lip-sync from voice loudness, blinking, mood: hook up = happy, hook down = worried, outro = happy; a scene can set `"mood"`). Host stands bottom-left; subtitles sit to its right.
- Videos are 60–90 s (narration 720–1,080 chars at ~12 chars/s, 5–9 scenes) since 2026-12-05. Writer picks a story `pattern` (mystery / twist / domino) and uses the `business` scene (what the company does, 12 paper icons) and `chain` scene (ripple effect; node % checked against data.json by the validator). Design: `docs/superpowers/specs/2026-12-05-longer-deeper-shorts-design.md`; preview: `episodes/_preview_long_2026-12-04`.
- Weekly 10-minute long-form videos live in `longform/` (separate from the Shorts; uses the lemo-opuscar library at `~/lemo-opuscar`). Read `longform/README.md` and `longform/WEEKLY.md` before working on them. Workflows: "L1 - Long voice", "L2 - Long render & upload".
