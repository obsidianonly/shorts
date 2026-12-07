# Background music for the long videos

Put upbeat tracks here (`.mp3`, `.wav`, `.m4a`, `.ogg`). The long videos use these instead of `assets/music/`
(the Shorts keep using `assets/music/`). Use tracks from YouTube Studio's Audio Library that say
"no attribution required", so the description needs no credit line.

- No `music` in script.json: a track is picked at random from this folder (same date = same pick).
- `"music": "<file name>"` in script.json picks one track.
- If this folder has no tracks, `assets/music/` is used.
- A track whose licence needs a credit (e.g. Kevin MacLeod, CC BY 4.0) gets a line in `credits.json`
  (file name → text); the uploader adds that line to the YouTube description automatically.
  `assets/music/credits.json` does the same for the Shorts.
