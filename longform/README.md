# Long-form deep dives (10 min, weekly)

Separate from the daily Shorts. Design: `docs/superpowers/specs/2026-12-06-longform-weekly-design.md`.
Weekly steps for Claude: `WEEKLY.md`.

## Flow
script.json + data.json (Claude) → push → **L1 - Long voice** (GitHub) commits voice/ →
film/ + preview.jpg (Claude) → owner says ผ่าน → approved.json → **L2 - Long render & upload** (GitHub) →
private video on the channel → owner makes it Public.

## Files per episode (`episodes/<YYYY-MM-DD>-<slug>/`)
topic.md · data.json · script.json · ที่มา.md (written by the validator) · voice/ (L1) · film/ (body film) ·
preview.jpg · approved.json · youtube.json (after upload). `build/` and `film/lf/` are generated, not committed.

Thumbnail: `thumb/` is the 1280×720 page (host + huge outlined text + logo tiles, spec from `script.json`
`thumbnail`); `python3 longform/tools/thumbnail.py <ep> [--out PATH]` renders `build/thumbnail.jpg` (≤ 2 MB) with
the lemo library's `still.mjs` (derives a default from the title if the field is missing). L2 renders it before
the upload; `upload_long.py` sets it with `thumbnails().set` (a failure is only a warning).

## Formats
`data.json`
```json
{
  "asof": "2026-12-06",
  "companies": {"NVDA": {"name": "Nvidia", "tier": "midstream", "role": "ออกแบบชิป AI"}},
  "facts": {
    "nvda_dc_rev": {"text": "รายได้ Data Center ของ Nvidia ปีงบ 2026", "numbers": ["115.2", "88%"],
                     "source": {"name": "Nvidia 10-K FY2026", "url": "https://...", "date": "2026-02-26"}}
  }
}
```
`script.json`
```json
{
  "date": "2026-12-06", "is_sample": false, "style": "<lemo slug>",
  "show_title": "ใยแมงมุมหุ้นเทคอเมริกา", "title": "<= 100 chars", "description": "...", "tags": ["หุ้นอเมริกา"],
  "thumbnail": {"text": ["line 1", "line 2"], "mood": "worried", "logos": ["NVDA"], "accent": "red"},   // optional
  "opening": {"lines": ["..."], "facts": []},
  "chapters": [{"title": "ต้นน้ำ: ใครผลิตชิป", "intro": ["..."], "lines": ["..."], "facts": ["nvda_dc_rev"]}],
  "closing": {"lines": ["..."], "facts": []}
}
```
`voice/timings.json` (written by L1; times are seconds from the start of each segment's voice)
```json
{"silent": false, "lead": 0.25, "tail": 0.7, "aligned": true, "takes": 6, "match": [0.83, …], "skipped": [],
 "segments": [{"id": "opening", "kind": "frame", "n": 0, "title": "", "voice": "opening.m4a", "hash": "…",
               "dur": 21.4, "total": 22.35,
               "text": "line 1\nline 2", "ct": [0.31, 0.38, …],
               "subs": [{"start": 0.31, "end": 2.1, "text": "..."}]}]}
```
- `text`: the segment's narration lines joined with `\n`, original spelling (what the subtitles show).
- `ct`: one time per character of `text` (2 decimals): when that character is spoken. From speech recognition
  when `aligned` is true; otherwise proportional to text length (snapped to pauses; always so with `--silent`).
- `subs`: subtitle chunks (~48 chars); each starts at its first character's `ct`, ends where the next starts.
- `aligned`: every take was timed by speech recognition (≥ 50 % of characters matched; `match` = share per take).
- `takes`: recordings kept: one per chapter (0 for `--silent`).
- `skipped`: script text the voice still left out after 2 tries (`{"take", "text"}`); must be empty to publish.
- `voice/asr.txt`: what the recogniser heard, per take — read it to spot words the voice said oddly.

How L1 makes the voice (`tools/voice_long.py`, `tools/align.py`): one Gemini TTS call per chapter (with the
interlude before it; the opening goes with chapter 1, the closing with the last chapter; lines joined by a newline,
segments by a blank line, respellings applied). Gemini skips script lines in longer takes (a 10-minute one-take
skipped 9 stretches, ~3-minute takes still skipped), so takes stay ~1.5 min. Exactly one model (`LONG_TTS_MODEL`,
default `gemini-2.5-flash-preview-tts`; voice `GEMINI_VOICE`, default Charon), so every take is the same voice;
render_long.py evens out loudness between takes. On HTTP 429/500/503 it waits 65 s and retries, up to 12 tries,
never another model. A take shorter than 0.6× or longer than 1.6× the expected length (chars / 12 per s) is
recorded once more. faster-whisper (`small`, Thai, CPU; `requirements-long.txt`, model cached in L1) times every
character; the take is cut per segment at the pause nearest each boundary.
A skip shows in the timing as 60 characters "spoken" in under 2.5 s (faster than anyone can talk;
`align.skipped_spans`); it is printed as a `::warning::` with the missing text. A take that skips (or misses its
last words) is recorded once more; if both attempts skip, the one that skipped less is kept and listed in
`timings.json` `skipped`. At most 2 calls per chapter (12 for 6 chapters).

`pronounce.json` (repo-wide) — how the voice should say a word; only the TTS input changes, subtitles keep the
script's spelling:
```json
{"Nvidia": "เอ็นวิเดีย", "TSMC": "ทีเอสเอ็มซี", "ดอลลาร์": "ดอลล่าร์"}
```
Keys are case-sensitive, the longest key wins ("SK Hynix" before "Hynix"), English keys match whole English
words only ("AI" does not touch "OpenAI" or "RAID"); keys starting with `_` are notes. One episode can add or
override entries with `"pronounce": {"Arm": "อาร์ม"}` in its `script.json`. Numbers stay as digits.
Segment ids, in order: `opening`, then per chapter i (1-based) `interlude{i}` (kind `frame`) and `ch{i}` (kind `body`), then `closing`.

**Body film contract** (`film/index.html`, written per episode): lemo page contract (`window.READY`, `window.render(t)`, `window.DUR`, optional `window.TEXTS`), reads chapter number from `new URLSearchParams(location.search).get('ch')`, loads `lf/timings.json` (render_long copies it in, subtitle times already shifted by `lead`), sets `DUR` to that chapter's `total`, reads numbers from `lf/data.json` (copy of the episode's data.json), draws subtitles with `LF.drawSubs` from `lf/subs.js`, Thai fonts from `lf/fonts/` (`Mitr-Medium.ttf`, `Mitr-Bold.ttf`, `Itim-Regular.ttf`).

**Films that draw everything** (`"full_film": true` in script.json): the opening, chapter cards and closing are drawn by the
episode's film too, not by `frame/`. The page is opened with `?seg=<segment id>` instead of `?ch=N`, and `lf/timings.json`
holds every segment. **3D films made in Blender** (`film/plates.json` present): see `blender/README.md`.

**Word-synced visuals.** In `lf/timings.json` (body) and the frame page's `seg.json`, each segment also carries
`text` and `ct` when the voice has them (voice v2), with `ct` already shifted by `lead`: the same clock as
`render(t)` and the subtitle cues. Key every visual to the moment its subject is *spoken* with
`LF.at(seg, needle, fromT = 0)` from `lf/subs.js`: it returns the time of the first character of the first
occurrence of `needle` in `seg.text` spoken at or after `fromT` (whitespace is ignored, so a needle may span a
line break), or `null` if not found / no `ct` (old timings). Use the phrase that *introduces* the subject, not a
later number: "ส่วนอัลฟาเบตใช้งบลงทุนไตรมาสเดียว 51.4 …" → key the Alphabet picture to `'อัลฟาเบต'`, not
`'51.4'`. Keep a fallback for `null` (e.g. the old subtitle-cue keying) so a film still renders with old
timings; a film that keys beats to spoken phrases should expose `window.CUEWARN = []` and push a message for every phrase it cannot find (also `console.warn('[CUEWARN] ...')`), because a typo would otherwise silently fall back to the late subtitle estimate. `node longform/tools/cuecheck.mjs <episode_dir>` opens every body chapter, renders a few times and exits 1 if anything was pushed (needs `film/lf/`, so render once first); `render_long.py` runs it before a full render and aborts on failure (`--stills` only prints a warning).

## Music
Background music comes from `longform/music/` (upbeat tracks; see its README), falling back to `assets/music/`.
script.json `"music"` picks one file. Mixed at 10 % under the voice; the master is -14 LUFS.

## Writing rules (lessons learned)
- `data.json` fact `numbers` must be written exactly as they appear in narration (e.g. "88%", "115.2", commas allowed; no "$"). The validator lets years 1900–2100 and integers <= 10 through without a fact; every other number needs one.
- Put a zero-width space (U+200B) at good word-break points in `show_title` and chapter `title` (Thai has no spaces; the frame page breaks lines only at U+200B, otherwise its fallback can split words like อเมริกา). The uploader strips U+200B from YouTube metadata.
- Keep each narration line <= 160 chars; subtitles are chunked at ~48 chars and shrink to fit.
- Body films must call `render(0)` / set READY only after Thai fonts load (`document.fonts.load(...)`), because the subtitle layer measures text.
- Run `python3 longform/tools/render_long.py <ep> --stills ...` once to create `film/lf/timings.json` before writing the film against it.
- The final mux needs ffmpeg 7: GitHub L2 downloads it; the cloud session can't, so full renders happen on GitHub only (`--only` and `--stills` work locally).
- L2 renders in parallel: job `plan` splits the episode (all frame pages = one part, each body chapter = one part), each part renders on its own GitHub machine (`render_long.py --only`), then job `render` downloads the parts and joins them with `--reuse` (+ voice, music, thumbnail, upload). Needed because 3D/WebGL films run ~6x slower on GitHub than in the cloud session (a 3D chapter of ~100 s takes about 1.5 h on one GitHub machine). A Blender film gets a `plates` stage first: 16 machines, ~3-4 h.
- L1 pushes a `voice:` commit back to the branch: `git pull --no-rebase` before pushing again.

## Local commands
python3 longform/tools/validate_long.py <ep>
python3 longform/tools/voice_long.py <ep> --silent          # no Gemini key: silent timing for drafts (no ASR)
python3 longform/tools/render_long.py <ep> --silent --stills ch1:5,ch2:20
python3 -m pytest longform/tests -q
Rendering the final film locally needs ffmpeg 7 (`mux.sh`); CI downloads it.

## Scheduled task
Sunday 03:00 Asia/Bangkok, fresh session, prompt = "Follow longform/WEEKLY.md section 1." Trigger id:
trig_01YS2WkxKbcN1RYHrXBt7RqL (first run Sunday 2026-12-13, about 03:08 Thai time)
