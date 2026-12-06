# Long-form v2: one-take voice, word-synced visuals, thumbnail — Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Steps use `- [ ]`.

**Goal:** Fix the owner's feedback on the pilot (voice changes between chapters, odd pronunciation, visuals late vs. narration, unattractive thumbnail/title) and re-make the pilot.

**Owner decisions (2026-12-06):** record the voice in one long take and cut it (fewer Gemini calls, one consistent voice); one Gemini model only; pronunciation dictionary (e.g. Nvidia → เอ็นวิเดีย, ดอลลาร์ → ดอลล่าร์) applied to the spoken text only; visuals and subtitles timed to the real voice (speech recognition); custom thumbnail "Nong Graph + big text + logos", uploaded automatically (channel is phone-verified); title style "question hook + explainer", pilot title exactly: `ถ้า Nvidia ล้ม ใครพังตาม? หุ้นเทคอเมริกาเชื่อมกันยังไง? อธิบายจบใน 10 นาที`; description's first 2 lines carry the strongest hook; re-make the pilot and upload as a new private video (owner deletes the old one).

## Global Constraints
- Everything from `docs/superpowers/plans/2026-12-06-longform-weekly.md` Global Constraints still holds, with the validator window now 480–660 s (estimate) and the final 480–720 s.
- Gemini TTS: exactly one model, `LONG_TTS_MODEL` env, default `gemini-2.5-flash-preview-tts`; voice `GEMINI_VOICE` (default `Charon`). On HTTP 429/500/503: wait 65 s and retry, up to 12 tries; never switch model.
- Free quota is small (≈3 requests/min; daily quota unknown, ≥15 observed; resets 15:00 Thai time): one episode should normally cost 1 TTS call (fallback ≤ 4).
- Subtitles stay in the original spelling; only the TTS input uses respellings.
- Do not modify `pipeline/`, `render/`, `automation/` or the Shorts workflows.
- Commits end with the session attribution lines; push only to `ccr-4159c39d-4wcy6x`.

## Task A — Voice v2 (one take + alignment + pronunciation)
Files: `longform/pronounce.json` (new), `longform/tools/voice_long.py`, `longform/tools/align.py` (new), tests, `.github/workflows/long-voice.yml`, `requirements-long.txt` (new: `faster-whisper`).
- `pronounce.json`: `{"Nvidia": "เอ็นวิเดีย", "NVIDIA": "เอ็นวิเดีย", "ดอลลาร์": "ดอลล่าร์", ...}` — seed with every English company/product name in the pilot script and common finance words; longest-match-first, case-sensitive keys. Per-episode overrides: optional `script.json` `"pronounce": {}` merged on top. `spoken(text, table) -> str`.
- One take: TTS input = all segments in order, lines joined by newline, segments separated by a blank line, with the existing STYLE prompt. Sanity: `0.6 * chars/CPS <= dur <= 1.6 * chars/CPS`, else retry once, then fall back to groups (opening+ch1+ch2…, ≤ 2 chapters per call, i.e. ≤ 4 calls). Each group checked the same way.
- Alignment (`align.py`): faster-whisper (`small` model, language `th`, `word_timestamps=True`, CPU int8) → words with times; build the recognised character stream with a time per character; align to the *spoken* script text (whitespace/punctuation removed) with `difflib.SequenceMatcher` (autojunk=False) and interpolate times for unmatched characters; map back to original-script characters (keep an index map through the respelling). Pure, unit-tested function: `char_times(script_chars, asr_chars, asr_times) -> list[float]` (monotonic non-decreasing). If fewer than 60 % of characters match, fall back to the current silence-snapped proportional timing for that take and print `::warning::`.
- Cutting: segment boundary = midpoint of the detected silence nearest to the aligned boundary (within 1.0 s), else the aligned time. Write `voice/<id>.m4a` per segment, as today.
- `timings.json` per segment additionally gets `text` (segment lines joined with `\n`, original spelling) and `ct` (time in seconds, relative to the segment's voice start, for each character of `text`, 2 decimals); `subs` are rebuilt from `ct` (each chunk starts at its first character's time). Keep `hash`, `dur`, `total`; top level gets `"aligned": true|false`, `"takes": N`.
- Keep: hash-based reuse is dropped (one take re-records everything); `--silent` still works (no ASR; proportional `ct`).
- L1: `pip install -r requirements-long.txt`; cache the Whisper model (`actions/cache` on `~/.cache/huggingface`).
- Tests: `spoken()` longest-match and index map; `char_times` with a synthetic ASR stream (insertions, deletions, substitutions); sanity bounds; grouping.

## Task B — Word-synced visuals
Files: `longform/frame/subs.js`, `longform/tools/render_long.py`, `longform/README.md` (contract), pilot `film/` keying.
- `LF.at(seg, needle, from=0) -> seconds|null`: time (shifted by lead, i.e. video time) when `needle`'s first character is spoken, searching `seg.text` from character offset of `from` seconds; `LF.drawSubs` unchanged.
- `render_long`: pass `text` and shifted `ct` into `lf/timings.json` (body) and `seg.json` (frame); also copy `data.json` (already done).
- Pilot film: every beat currently keyed to a subtitle keyword uses `LF.at(seg, <spoken subject phrase>)` instead (a number keyword moves to the subject phrase that introduces it, e.g. ch4 Alphabet beat → `'อัลฟาเบต'`), with the old cue keying as fallback when `ct` is missing. Check with stills at the new times.

## Task C — Thumbnail + title/description
Files: `longform/thumb/index.html` + `thumb.js` (new, 1280×720 page using `render/character.js`, fonts from `assets/fonts`, logos from `assets/logos`), `longform/tools/thumbnail.py` (new: renders `build/thumbnail.jpg` ≤ 2 MB via Playwright or lemo `still.mjs --size 1280x720`), `longform/tools/upload_long.py` (after insert: `thumbnails().set(videoId, media_body=thumbnail.jpg)`; failure → warning, not fatal), `.github/workflows/long-render.yml` (render thumbnail before upload; add it to the artifact), `longform/WEEKLY.md` (thumbnail + title rules, show thumbnail in the preview step), pilot `script.json` (`title`, `description`, `thumbnail`).
- `script.json` `"thumbnail": {"text": ["ถ้า Nvidia ล้ม", "ใครพังตาม?"], "mood": "worried", "logos": ["NVDA","MSFT","GOOGL","AMZN"], "accent": "red"}` — 1–2 lines, ≤ 14 Thai chars per line, huge bold Mitr with thick outline, host big on the left, logos as a row/fan on the right, high contrast, readable at 160 px wide.
- Validator: optional `thumbnail` checked (text lines ≤ 2, ≤ 16 chars each, logos exist in `assets/logos`).
- Title rule (WEEKLY): question hook naming a famous company + explainer promise (≤ 100 chars). Description: first 2 lines = hook + what the viewer will understand; then chapters, sources, disclaimer.

## Task D — Re-make the pilot
1. Move `longform/episodes/2026-12-06-tech-web/youtube.json` → `youtube_v1.json` (keep the old id for the record).
2. Push → L1 records the one-take voice; check `aligned`, takes, total length, spot-check pronunciation by listening points (ASR text vs script).
3. Stills at the re-keyed beats (ch4 Alphabet), render the thumbnail, send owner thumbnail + new excerpt (for information).
4. Update `approved.json` date → push → L2 renders, uploads, sets thumbnail; report link; remind owner to delete the old private video.
