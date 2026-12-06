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
  "opening": {"lines": ["..."], "facts": []},
  "chapters": [{"title": "ต้นน้ำ: ใครผลิตชิป", "intro": ["..."], "lines": ["..."], "facts": ["nvda_dc_rev"]}],
  "closing": {"lines": ["..."], "facts": []}
}
```
`voice/timings.json` (written by L1; times are seconds from the start of each segment's voice)
```json
{"silent": false, "lead": 0.25, "tail": 0.7,
 "segments": [{"id": "opening", "kind": "frame", "n": 0, "title": "", "voice": "opening.m4a", "hash": "…",
               "dur": 21.4, "total": 22.35, "subs": [{"start": 0.0, "end": 2.1, "text": "..."}]}]}
```
Segment ids, in order: `opening`, then per chapter i (1-based) `interlude{i}` (kind `frame`) and `ch{i}` (kind `body`), then `closing`.

**Body film contract** (`film/index.html`, written per episode): lemo page contract (`window.READY`, `window.render(t)`, `window.DUR`, optional `window.TEXTS`), reads chapter number from `new URLSearchParams(location.search).get('ch')`, loads `lf/timings.json` (render_long copies it in, subtitle times already shifted by `lead`), sets `DUR` to that chapter's `total`, reads numbers from `lf/data.json` (copy of the episode's data.json), draws subtitles with `LF.drawSubs` from `lf/subs.js`, Thai fonts from `lf/fonts/` (`Mitr-Medium.ttf`, `Mitr-Bold.ttf`, `Itim-Regular.ttf`).

## Writing rules (lessons learned)
- `data.json` fact `numbers` must be written exactly as they appear in narration (e.g. "88%", "115.2", commas allowed; no "$"). The validator lets years 1900–2100 and integers <= 10 through without a fact; every other number needs one.
- Put a zero-width space (U+200B) at good word-break points in `show_title` and chapter `title` (Thai has no spaces; the frame page breaks lines only at U+200B, otherwise its fallback can split words like อเมริกา). The uploader strips U+200B from YouTube metadata.
- Keep each narration line <= 160 chars; subtitles are chunked at ~48 chars and shrink to fit.
- Body films must call `render(0)` / set READY only after Thai fonts load (`document.fonts.load(...)`), because the subtitle layer measures text.
- Run `python3 longform/tools/render_long.py <ep> --stills ...` once to create `film/lf/timings.json` before writing the film against it.
- The final mux needs ffmpeg 7: GitHub L2 downloads it; the cloud session can't, so full renders happen on GitHub only (`--only` and `--stills` work locally).
- L1 pushes a `voice:` commit back to the branch: `git pull --no-rebase` before pushing again.

## Local commands
python3 longform/tools/validate_long.py <ep>
python3 longform/tools/voice_long.py <ep> --silent          # no Gemini key: silent timing for drafts
python3 longform/tools/render_long.py <ep> --silent --stills ch1:5,ch2:20
python3 -m pytest longform/tests -q
Rendering the final film locally needs ffmpeg 7 (`mux.sh`); CI downloads it.

## Scheduled task
Sunday 03:00 Asia/Bangkok, fresh session, prompt = "Follow longform/WEEKLY.md section 1." Trigger id:
trig_01YS2WkxKbcN1RYHrXBt7RqL (first run Sunday 2026-12-13, about 03:08 Thai time)
