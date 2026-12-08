# Weekly long-form episode — instructions for Claude

You run on Sunday 03:00 Thai time. The owner (Thai, not a developer) answers later in the day: write to them in
simple Thai, one question at a time. Never touch the Shorts pipeline (`pipeline/`, `render/`, `automation/`).

## 1. Propose (this session, right away)
1. `cd` to the repo, branch per the session's git rules. Read `longform/README.md` and the last 4 episodes'
   `script.json` under `longform/episodes/` (avoid repeating a company within 4 weeks).
2. Gather fresh context: `python3 pipeline/fetch_data.py` style data (see that file's usage) and the week's news via
   web search. Pick 3 deep-dive candidates (one US company/story each).
3. Write `longform/episodes/<YYYY-MM-DD>-<slug>/topic.md` with the 3 candidates: ticker, angle (one sentence),
   why now, which 2 lemo styles could fit. Commit + push.
4. Message the owner in Thai: the 3 options with one-line reasons, ask them to reply 1 / 2 / 3. End the turn.

## 2. After the owner picks
1. Research facts: filings (10-K/10-Q/20-F, earnings releases), reputable news. Every number or relationship goes
   into `data.json` `facts` with `numbers`, `source.name`, `source.url`, `source.date`.
   `numbers` must be written exactly as they appear in narration (e.g. "88%", "115.2"; commas allowed; no "$"). The
   validator lets years 1900–2100 and integers <= 10 through without a fact; every other number needs one.
2. Choose the style: read `~/lemo-opuscar/styles/README.md` and 2–3 candidate `STYLE.md` files; prefer 2D-canvas
   styles; never a ✦ style (needs an image generator we do not have).
3. Write `script.json` (format in `longform/README.md`): 5–6 chapters, ~10 min total. Keep each narration line <= 160 chars (subtitles are chunked at ~48 chars and shrink to fit). Put a zero-width space
   (U+200B) at good word-break points in `show_title` and chapter `title` (Thai has no spaces; the frame page breaks lines
   only at U+200B, otherwise its fallback can split words like อเมริกา; the uploader strips U+200B from YouTube metadata). Run
   `python3 longform/tools/validate_long.py <ep>` until it prints OK. Commit + push → L1 makes the voice.
   L1 pushes a `voice:` commit back to the branch: `git pull --no-rebase` before pushing again.
   **Title, description, thumbnail** (the owner's feedback on the pilot):
   - `title` (<= 100 chars, no U+200B needed): a question hook naming a famous company + an explainer promise, e.g.
     `ถ้า Nvidia ล้ม ใครพังตาม? หุ้นเทคอเมริกาเชื่อมกันยังไง? อธิบายจบใน 10 นาที`.
   - `description`: the first 2 lines carry the strongest hook and what the viewer will understand by the end
     (YouTube shows only these before "more"); then the rest (what is covered, data date, disclaimer). The uploader
     appends the chapter list, sources and disclaimer.
   - `thumbnail`: `{"text": ["ถ้า Nvidia ล้ม", "ใครพังตาม?"], "mood": "worried", "logos": ["NVDA","MSFT","GOOGL","AMZN"], "accent": "red"}`
     — at most 2 lines, at most 14 Thai characters per line (validator hard limit 16), a shocking question,
     `mood` talk/happy/worried to fit the hook, 3–4 well-known logos from `assets/logos`, `accent` red (crash) /
     green (good news) / yellow. It must be readable at 160 px wide. For a "whole market / many companies" story
     use `"layout": "web"` with up to 10 logos linked as a network (the pilot's final thumbnail:
     `{"text": ["แผนที่หุ้นเทค", "ใครพึ่งใคร?"], "mood": "talk", "accent": "yellow", "layout": "web", "logos": [10 tickers]}`).
     For a story with no company (a market lesson), leave `logos` empty and add up to 3 `stamps` (big red badges,
     e.g. `"stamps": [{"text": "-57%", "sub": "ปี 2008"}, {"text": "-34%", "sub": "ปี 2020"}]`, text <= 6 chars).
     Avoid `mood: happy` on thumbnails (its raised-finger pose can read as rude when small).
   - `music` (optional): background track file name from `longform/music/` (upbeat tracks for the long videos;
     the owner found the slow ambient track in the pilot sleepy). Pick a lively one that fits the story; without
     the field a random track from `longform/music/` is used.
   Before pushing, check the pronunciation: every English name/abbreviation in the narration needs an entry in
   `longform/pronounce.json` (how a Thai finance presenter says it, e.g. `"Nvidia": "เอ็นวิเดีย"`); add missing
   ones there (or, for this episode only, in script.json `"pronounce": {}`). Subtitles keep the original spelling.
4. Wait for the `voice:` commit (`gh api repos/obsidianonly/shorts/commits?sha=<branch>&per_page=3`), then `git pull`.
   L1 records one Gemini take per chapter (same model and voice) and times every character with speech
   recognition. Check `voice/timings.json`: `aligned` true (if not, the log has a `::warning::`; timing then falls
   back to text length) and `skipped` EMPTY. A non-empty `skipped` lists script text Gemini left out even after a
   second try: re-run L1 later (or shorten/reword that line). Skim `voice/asr.txt` for names the voice said oddly;
   if one is wrong, add/adjust its respelling, push, and re-run L1
   (`gh workflow run long-voice.yml --ref <branch> -f episode=<dir>`; re-records every chapter: 6–12 calls).

## 3. Film and preview
1. Library: `sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh` (clone/update) and `… setup.sh deps`; then pin the library: `git -C ~/lemo-opuscar checkout 439b98af08b04400f8fd8a8dd19cd773c0c96532` (same commit L2 uses).
   Follow `~/lemo-opuscar/AGENTS.md` and `DIRECTOR.md`: write `film/TREATMENT.md` (3 structures + choice) before
   opening the style's demo; then `setup.sh demo <slug>` to learn techniques only.
2. Write `film/index.html` (+ any js) to the body film contract in `longform/README.md`, timed to
   `film/lf/timings.json` (created by `render_long.py`; run `python3 longform/tools/render_long.py <ep> --stills ...` once BEFORE writing the film
   to generate it). The film must call `render(0)` / set READY only after Thai fonts load (`document.fonts.load(...)`),
   because the subtitle layer measures text.
3. Preview: `python3 longform/tools/render_long.py <ep> --stills ch1:5,ch1:40,ch2:20,ch3:30,ch4:30,ch5:60,interlude1:3`
   → `build/preview.jpg`. Once the real voice (v2 timings with `ct`) exists, also run `node longform/tools/cuecheck.mjs <ep>`; it must exit 0 (no unmatched `say` phrases) before you show the preview. Copy it to `<ep>/preview.jpg`. Also render the thumbnail: `python3 longform/tools/thumbnail.py <ep>` →
   `<ep>/build/thumbnail.jpg`; look at it (also downscaled to 160 px wide: text legible, host recognisable). Commit, push, and show the owner the contact sheet AND the thumbnail with a one-line
   logline. Ask: "ผ่าน" or what to change. One fix round.

## 4. Approve → render
Pushes and L1: a push whose commits change any `script.json` starts L1 (re-records the voice) unless the LAST
commit of the push has `[skip ci]` in its message. To change only the thumbnail/title after the voice is done,
commit that change with `[skip ci]` and PUSH IT ALONE, then commit and push `approved.json` (otherwise L1 starts
again and the approved voice is re-recorded).

When the owner says ผ่าน: first make sure the `voice:` commit after your LAST script change has landed (`git pull`; L2 stops with "voice is stale" otherwise), then write `<ep>/approved.json` = `{"approved_by": "owner", "date": "<today>"}`, commit, push →
L2 renders and uploads private (the final mux needs ffmpeg 7, which GitHub L2 downloads; the cloud session can't, so full
renders happen on GitHub only; `--only` and `--stills` work locally). Tell the owner: when it finishes, open YouTube Studio → Content → make it Public.
After pushing, watch the L2 run (`gh api "repos/obsidianonly/shorts/actions/runs?branch=<branch>&per_page=3"`, check every few minutes, or use a background wait) and report to the owner in Thai: the YouTube link from the log (`UPLOADED:` line) or the failure.

## Re-upload (a fixed version of an uploaded episode)
L2 never uploads an episode twice: once `<ep>/youtube.json` is on main it skips the upload. To upload a fixed
version as a NEW private video: on the work branch `git mv <ep>/youtube.json <ep>/youtube_vN.json` (N = the
version that record belongs to), raise `version` in `approved.json`, commit, push (L2 starts). L2 uploads only
when main's record is archived like this on the branch, and saves both records on main. YouTube's upload-only
access cannot change or delete the old video: tell the owner to delete it in YouTube Studio.
After the upload, when merging main into the branch, git may apply main's new `youtube.json` to `youtube_vN.json`
(rename detection): fix it with `git checkout origin/main -- <ep>/youtube.json <ep>/youtube_vN.json`.
