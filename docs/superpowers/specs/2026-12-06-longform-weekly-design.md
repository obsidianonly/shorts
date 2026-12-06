# Weekly long-form deep dives (10 min, lemo-opuscar styles) — design

Agreed with the owner on 2026-12-06 (brainstorming session). Pending owner review of this document.

## สรุปภาษาไทย (สำหรับเจ้าของช่อง)
- วิดีโอยาว **~10 นาที แนวนอน 16:9** เจาะลึกหุ้นอเมริกา 1 เรื่องต่อตอน ลง **ช่องเดิม "หุ้นอเมริกา"** สัปดาห์ละ 1 ตอน
- **ทุกวันอาทิตย์ ตี 3 (เวลาไทย)** Claude เปิดเซสชันเสนอ 3 หัวข้อ → คุณเลือก 1 → Claude เขียนบทและเลือกสไตล์ → GitHub ทำเสียง → Claude ส่งภาพตัวอย่าง 6–9 ช็อต → คุณอนุมัติ → GitHub เรนเดอร์และอัปแบบ **ส่วนตัว** → คุณกด Public
- **กรอบประจำช่องคงที่** (ฉากเปิด / คั่นบท / ปิด มีน้องกราฟ) ส่วน **เนื้อหาตรงกลางเปลี่ยนสไตล์ lemo-opuscar ตามเรื่อง** และเล่นเต็มจอ
- แยกจากระบบ Shorts อัตโนมัติทั้งหมด (โฟลเดอร์ `longform/`)
- เริ่มจาก **ตอนนำร่อง 1 ตอน** เพื่อวัดเวลาและโควตาจริง ถ้าหนักเกินไปจะถอยไปแบบผสม (ใช้ lemo แค่ 2–3 ฉากเด่น)

## Decisions
| Topic | Decision |
|---|---|
| Subject | US stocks, one company/story per episode, in depth |
| Length / format | ~10 min (accept 8–12 min), 16:9 landscape 1920×1080, Thai narration + Thai subtitles |
| Channel | Same channel as the Shorts ("หุ้นอเมริกา"); YouTube files it under the Videos tab |
| Cadence | 1 episode per week |
| Topic choice | Claude proposes 3 topics with reasons, owner picks 1 |
| Topic trigger | Claude scheduled task, every Sunday 03:00 Asia/Bangkok, fresh session each firing |
| Visual approach | Fixed channel frame + a lemo-opuscar style for the body, chosen per episode to fit the story |
| Host | น้องกราฟ appears only in the opening, chapter interludes and closing, not over the body |
| Voice | Gemini TTS, same setup as the Shorts (`GEMINI_VOICE`, `GEMINI_TTS_MODELS`) |
| Build approach | Full lemo-opuscar body ("approach 1"), starting with one pilot episode; fallback "approach 3" (lemo for 2–3 hero sequences, reusable data scenes for the rest) if the pilot is too costly |
| Upload | Private; owner reviews in YouTube Studio and makes it public |

## Weekly flow
1. **Propose** (Claude, Sunday 03:00): fetch recent data/news (reuse `pipeline/fetch_data.py`), write
   `longform/episodes/<date>/topic.md` with 3 candidates (ticker, angle, why now, which style might fit), message the owner.
2. **Pick** (owner): replies 1 / 2 / 3.
3. **Script + style** (Claude): `script.json` with 5–6 chapters (~90–110 s each), title/description/tags,
   chosen lemo style slug. Narration total ≈ 7,000–8,000 Thai chars (at ~12 chars/s ≈ 10 min). Validator window: 480–660 s estimated (real Gemini speed is ~10.5–11 chars/s, ~6% slower); voice_long also fails if the recorded total is outside 480–720 s. Run the validator.
4. **Voice** (GitHub workflow L1): Gemini TTS per chapter + opening/interludes/closing lines; commits
   `voice/*.wav` (or compressed audio) and `voice/timings.json` (duration per segment, per subtitle line) back to the branch.
5. **Preview** (Claude): writes the body film code in `film/` to those timings, following the lemo library's
   `AGENTS.md` / `DIRECTOR.md` (treatment first, style invariants from the style's `STYLE.md`); renders a 6–9 shot
   contact sheet `preview.png` and sends it to the owner with the logline.
6. **Approve** (owner): "ผ่าน" or notes (one fix round per the library's rules).
7. **Render + upload** (GitHub workflow L2): installs the lemo library + ffmpeg 7, renders the body chapters,
   renders frame segments, concatenates, mixes voice + music, checks, uploads private.
8. **Publish** (owner): YouTube Studio → Public.

## Files
```
longform/
  README.md                 how the weekly flow works (for Claude sessions)
  WEEKLY.md                 instructions the Sunday scheduled task follows
  frame/                    reusable channel frame, built once
    frame.html / frame.js   16:9 opening, interlude (chapter number + title), closing; น้องกราฟ via render/character.js
    subtitles.js            Thai subtitle layer shared by frame and body
  tools/
    validate_long.py        length, chapters, numbers vs data.json (reuse pipeline/validate_script.py logic)
    voice_long.py           Gemini TTS per segment -> voice/ + timings.json (reuse pipeline/make_video.py tts())
    render_long.py          renders frame segments + body chapters, concat, mix, length check
    upload_long.py          YouTube upload without #shorts (reuse pipeline/upload_youtube.py)
  episodes/<date>/
    topic.md  data.json  script.json  voice/  film/  preview.png  youtube.json (after upload)
.github/workflows/
  long-voice.yml            "L1 - Long voice" (manual dispatch + on push of script.json under longform/episodes)
  long-render.yml           "L2 - Long render & upload" (manual dispatch with episode + upload checkbox)
```
The Shorts files (`pipeline/`, `render/`, `automation/`, existing workflows) are only read/imported, never changed,
except shared helpers if a small refactor is needed to import `tts()` / upload code cleanly.

## script.json (shape)
```json
{
  "date": "2026-12-13", "ticker": "NVDA", "style": "broadcast-news",
  "title": "...", "description": "...", "tags": ["..."],
  "opening": {"lines": ["..."]},
  "chapters": [{"title": "...", "lines": ["..."], "numbers": [{"text": "+12%", "source": "data.json:path"}]}],
  "closing": {"lines": ["..."]}
}
```
Each `lines` entry is one subtitle line and one TTS chunk boundary.

## Rendering
- Body chapters use the lemo library's own renderer (`$LIB/core/render/…`) with the project folder
  `longform/episodes/<date>/film/`; `build.sh` there sets `LIB=` at the top (library rule: never `../..`).
- The lemo library's TTS is not used (no Thai); its pages read our `voice/timings.json` for shot timing.
- Frame segments render through Playwright like the Shorts (`render/engine.js` patterns), at 1920×1080.
- Final assembly with ffmpeg 7 (static build downloaded in the workflow; the session machine has 6.x, so local
  checks use stills/short clips only).
- Music: random track from `assets/music`, ducked under the voice.
- No LemoLab sign-off/watermark in the output (library rule for user films).

## Error handling and checks
- Validator must pass before L1 runs (chapter count 5–6, narration length band, every number traced to `data.json`).
- L1/L2 fail loudly in GitHub Actions; nothing is uploaded on failure.
- L2 refuses to upload if final length < 8 min or > 12 min, if audio/video durations differ by > 1 s, or if any
  chapter render is missing.
- The finished MP4 is kept as an Actions artifact (not committed: GitHub's 100 MB file limit).
- `automation/ROUTINE.md` keeps its rule that the daily Shorts routine never uses lemo-opuscar.

## Testing
- Unit-level: validator on a sample script (pass + deliberate failures); timings.json parsing.
- Integration: `longform/episodes/_sample/` with a short (~1 min, 2 chapters) script rendered end to end with
  `--silent`, no upload.
- Pilot: one real episode through all 8 steps; report wall time, number of sessions and quota feel to the owner.

## Pilot episode (chosen by the owner on 2026-12-06)
- Topic: **the US big-tech web** — how the major US tech companies are linked: who lends to / invests in whom,
  who buys from whom, who is customer and who is supplier, which companies are upstream / midstream / downstream,
  and how a sales drop at one company ripples down the chain. As detailed and complete as possible.
- Skips step 1 (topic chosen). The ~1 min integration sample is an excerpt of this pilot (e.g. the upstream
  "who makes the chips" section), so it is reused in the full episode.
- Relationship facts (customers, suppliers, loans, stakes, revenue shares) do not come from `fetch_data.py`:
  they are researched from company filings (10-K/20-F, earnings releases) and reputable news, stored in
  `data.json` with a source URL and date per fact, and listed in `ที่มา.md` like the Shorts. The validator traces
  every on-screen number and relationship to such an entry.

## Out of scope (for now)
- Fully unattended weekly episodes (decided against until the pilot passes).
- Thumbnails (YouTube's auto-pick is used; can be added later).
- A separate channel or new YouTube credentials.
