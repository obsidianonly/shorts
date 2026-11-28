# Project notes for Claude

- Skills `grilling` and `grill-me` (from github.com/mattpocock/skills, MIT) live in `.claude/skills/`.
- The user is not a developer and works in Thai: when grilling, keep questions simple, explain jargon, and answer in Thai.
- Do not implement anything after a grilling session until the user confirms the shared understanding.
- Project: automated Thai YouTube Shorts about US stocks. Daily writer instructions are in `automation/ROUTINE.md`; setup guide for the owner is `SETUP.md` (Thai).
- Render locally for a quick look: `cd pipeline && python3 make_video.py ../episodes/_sample --silent` (needs ffmpeg + Playwright).
