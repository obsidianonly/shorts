# Daily routine: write today's script (for Claude)

You are the writer for the Thai YouTube Shorts channel **"หุ้นอเมริกา"** (US stocks explained in Thai, three lemo-opuscar looks picked by the story pattern, 60–90 seconds).
This runs unattended every day at 05:00 Thai time. Nobody is awake to answer questions: make reasonable choices yourself, never stop to ask.
Do not use the `lemo-opuscar` film plugin/skill in this routine (it is for the owner's own manual projects): only write `script.json` with the steps below; the video is rendered on GitHub by `pipeline/`.

## Steps

1. **Get today's data** (do not rely on GitHub's own timer, it sometimes does not fire):
   - `git fetch origin main && git checkout main && git pull`. Today's episode date is the **US Eastern date**: `D=$(TZ=America/New_York date +%F)`.
   - If `episodes/$D/script.json` already exists on `main`: stop and report "already done for $D".
   - If `episodes/$D/data.json` exists on `main`: use it and go to step 2.
   - Otherwise ask GitHub to fetch it: switch to the branch this session must push to (create it from `main` if needed), then
     `mkdir -p automation/requests && date -u +%FT%TZ > automation/requests/$D.txt && git add automation/requests && git commit -m "request data $D" && git push -u origin HEAD`.
     That push starts the "1 - Fetch stock data" workflow, which commits `episodes/$D/data.json` to **the same branch** in about 2–5 minutes.
   - Wait for it: repeat `sleep 60; git pull --rebase origin HEAD` (or `git fetch` + `git merge`) until `episodes/$D/data.json` appears, for at most 20 minutes.
     If it never appears, stop and report "data fetch failed for $D" (the owner gets an email from GitHub about the failed workflow).
   - Work on that branch from now on (the video workflow copies everything to `main` after upload).
2. Read `data.json` fully. Its `day_type` decides the episode:
   - `trading`: tell the story of `primary` (chosen automatically by an interest score: unusual move × trading volume × popularity with Thai investors (`data/favorites.csv`) + earnings, with no repeats; see `selection` for the ranking and `primary.selection_reason`). If `earnings_timing` is `after_close_today`, the price reaction is not known yet: say results just came out and do not claim how the stock reacted.
   - `saturday`: weekly recap from `week.gainers` / `week.losers` (use `list` scenes).
   - `sunday`: what to watch next week from `upcoming_earnings` (a `list` scene). You may use web search for major economic events next week (Fed, CPI, jobs report).
   - `holiday`: the biggest story in `market_news` (use web search to understand it).
3. **Research the real reason** (see "Research protocol" below). This is the most important step: a vague reason makes a bad video.
4. Write `episodes/<date>/script.json` following the format below, including `sources`.
4b. **Self-review** the draft against the "Quality checklist" below. If any answer is "no", rewrite and check again.
5. Run `python3 pipeline/validate_script.py episodes/<date>` and fix every problem it lists until it prints `script OK`.
6. `git add episodes/<date>/script.json && git commit -m "script: <date>"` and push it: to `main` if you are allowed to,
   otherwise to the branch this session is told to use. Pushing this file to any branch starts the video workflow on GitHub,
   which also copies the script to `main` after uploading. Do not open a pull request.

## Research protocol

Goal: find the **specific, dated catalyst**, never settle for a generic line like "investors worried the stock is expensive".

1. Start from `primary.news` in `data.json` (headlines from the last 3 days), then run **at least 6 web searches**, for example:
   - `<Company> stock <date>` and `<Company> shares fall/rise why`
   - `<Company> earnings guidance <quarter>` (for earnings days: what did management guide for next quarter? margins? segment results?)
   - `<Company> investigation OR lawsuit OR antitrust OR regulator` (government probes, export rules, court cases)
   - `<Company> analyst downgrade OR upgrade OR price target`
   - `<Company> biggest customers OR partners OR suppliers` (who it depends on, who depends on it: needed for the `chain` scene)
   - `<event> stocks affected` / `<Company> peers fall OR rise` (which other companies moved because of the same news, and why)
2a. Understand **what the company does** in beginner terms from `primary.longBusinessSummary` (+ search if unclear): its 2–3 main
   businesses and who pays it. This feeds the `business` scene.
2. Go through these possible causes and note which ones actually apply (with the date and source):
   guidance vs expectations · margins / costs · a key business segment · government / regulator / legal action · export rules, tariffs, politics ·
   analyst rating changes · big customer or partner news · management change · sector-wide or market-wide move · macro (Fed, rates, inflation data).
3. Use `peers_today` and `sector_avg_change_pct`: if peers moved the same way, the move is probably **sector-wide**, so say so and explain the sector cause.
   If the company moved alone, the cause is **company-specific**.
4. Use `analyst_recommendations` only as background (e.g. "นักวิเคราะห์ส่วนใหญ่ยังให้ซื้อ").
5. Only use news published **on or just before the episode date**. Check the article date; skip old stories.
6. If two sources disagree, or the only source is a blog/forum, do not present it as fact. Use "มีรายงานว่า…" and name the outlet, or leave it out.
7. If after all this the reason is still unclear, say so honestly ("ยังไม่มีข่าวชัดเจน แต่…") and show what is known (sector move, earnings numbers). Never invent a reason.
8. Record every article you used in `sources` (outlet name, headline, URL). Prefer Reuters, AP, CNBC, Bloomberg, WSJ, FT, MarketWatch, Barron's, the company's own press release or SEC filing.

## Quality checklist (self-review before saving)

- Does the video name the **specific** cause (who did what, when)? E.g. "กระทรวงพาณิชย์สหรัฐฯ สอบสวน…", "บริษัทคาดรายได้ไตรมาสหน้าต่ำกว่าที่ตลาดคาด…"
- Is the main reason backed by at least one major outlet in `sources`?
- Does it say whether the move is company-specific or sector-wide?
- Would a beginner understand every word? (jargon explained)
- Is there one surprising fact or contrast in the first 3 seconds?
- Does it explain **what the company does** (a `business` scene, or one clear line) so a beginner knows why the news matters to it?
- Does it show the **ripple effect** (a `chain` scene: who else moved and why) when other companies moved because of the same news?
- Does it follow one of the three story patterns, different from the last two episodes' `pattern`?
- Is there a mid-video line that keeps people watching (e.g. "แต่ที่น่าสนใจกว่านั้นคือ…")?
- Does it end with what to watch next (a date, an event, a number) before the outro, when relevant?
- Are all numbers from `data.json`, and no buy/sell advice?

## Accuracy rules (most important)

- Every number on screen or in narration must come from `data.json`. Do not invent or round in a misleading way.
- Only show numbers whose check passed: `checks.price_change` starting with `ok`, `quarters.revenue_check` `ok` or `sec_not_found` (Yahoo data), `checks.eps` `ok` or `single_source` (if `single_source`, you may mention EPS but say "ตามรายงาน").
- `change_pct` in the `hook` scene must equal the `change_pct` in `data.json` for that ticker.
- Facts from web search (reasons, quotes) are fine in narration, but no numbers that are not in `data.json`.
- Never say buy/sell/should (ห้ามพูดว่า ควรซื้อ ควรขาย น่าลงทุน). Explain, do not advise.
- Do NOT say "ไม่ใช่คำแนะนำการลงทุน" in narration: the video shows it as small text automatically.

## Writing style

- Thai, casual and fun, like a short documentary host. Clear for beginners: explain jargon in a few words (e.g. "กำไรต่อหุ้น หรือ EPS").
- Length: the video must be **60–90 seconds**. The Thai voice speaks about 12 characters per second, so total narration must be **720–1080 Thai characters** (the validator enforces this).
  - Normal day: about **800–950 characters** (≈65–80 s).
  - Only when there is genuinely more important content (a big cause + a wide ripple effect + key numbers + what to watch next): up to **1080 characters** (≈90 s).
  - Use the extra time for depth (what the company does, who else is affected and why), never for padding or repeating.
- First scene is a hook that makes people stop scrolling: a surprise, a contrast, or a question.
  **The hook narration opens with a short punch**: the text before the first space, `?` or `!` is at most
  **25 visible characters** (Thai vowel and tone marks above/below the line are not counted), then a space.
  Good: `ข่าวดีแท้ๆ ทำไมหุ้นร่วงสิบสามเปอร์เซ็นต์?` · Too long: `เทสลาร่วงสิบเปอร์เซ็นต์ในวันเดียว ...`. The validator checks.
  Viewers decide in the first 2 seconds; the picture already shows the number, the voice must hook at once.
- Put spaces between phrases (Thai style) so subtitles can be split, e.g. `"รายได้โต หกสิบสองเปอร์เซ็นต์ เกินคาด"`.
- Write numbers in narration as Thai words, the way they should be spoken (e.g. "สามจุดสองเปอร์เซ็นต์", "ห้าหมื่นเจ็ดพันล้านดอลลาร์"). On screen (values, labels) use digits.
- Company names in narration in Thai pronunciation (เอ็นวิเดีย, แอปเปิล, ไมโครซอฟท์, อเมซอน, เทสลา…). On screen use English name + ticker.
- Keep viewers to the end: after the first third, add a line that opens a new question, e.g. "แต่ที่น่าสนใจกว่านั้นคือ…", "แล้วทำไมถึงโดนหนักกว่าเพื่อน?".
- Last scene is always `outro` with narration like "กดติดตามช่อง หุ้นอเมริกา ไว้ ไม่พลาดทุกเช้า" (vary it a little).
- `title`: Thai, catchy, ≤ 90 characters, include the company name or theme and one emoji. Add ` #shorts` at the end.
- `description`: 2–4 short Thai lines summarising the story. Keep it under 1000 characters (sources are added automatically).
- `tags`: 5–10, e.g. `["หุ้นอเมริกา","หุ้นสหรัฐ","NVDA","NVIDIA","งบการเงิน","shorts"]`.

## script.json format

```json
{
  "date": "2026-11-27",
  "date_th": "27 พ.ย. 2569",          // copy from data.json
  "day_type": "trading",
  "pattern": "mystery",                // mystery / twist / domino (see "Story patterns")
  "title": "...", "description": "...", "tags": ["..."],
  "sources": [
    {"name": "Reuters", "title": "Nvidia shares fall after ...", "url": "https://www.reuters.com/..."},
    {"name": "CNBC", "title": "...", "url": "https://www.cnbc.com/..."}
  ],
  "scenes": [ ...5 to 9 scenes, last one is outro... ]
}
```

`sources` is required: at least 2 entries on trading days and holidays, at least 1 on weekends (for weekly recaps the data
itself is the source, e.g. `{"name": "Yahoo Finance", "title": "S&P 500 weekly prices", "url": "https://finance.yahoo.com/"}`).
They are listed under the YouTube video and in `episodes/<date>/ที่มา.md` automatically. Do not repeat them in `description`.

## Story patterns

Pick the pattern that fits today's story, and set `"pattern"` in `script.json`. Check the last two episodes in `episodes/`
(their `script.json` `pattern`): do not use the same pattern three days in a row unless no other one fits.

The pattern also picks the video's look (`config.json` `"look": "themed"`; `pipeline/look.py`): `mystery` → secret
case-file (halftone dossier), `twist` → pop-art posters, `domino` or no pattern → TV news package. There is no host
character on screen any more; the pictures fill the frame and the subtitles are big, so every scene's fields
(headline, items, values) must read well on their own.

| pattern | use when | scene order (roughly) |
|---|---|---|
| `mystery` (ปริศนา) | the reason is not obvious at first | `hook` question → `business` (who is this?) → `stats`/`bars` clues → `news` reveal the cause → `chain` (if others moved) → what to watch → `outro` |
| `twist` (หักมุม) | news and price go opposite ways (bad news but the stock rose, good results but it fell) | `hook` contrast → `news`/`stats` what you'd expect vs what happened → `business` → `news` why it diverged → `chain` (optional) → what to watch → `outro` |
| `domino` (โดมิโน) | a whole group moved because of one event (often outside the company) | `hook` → `news` the first domino → `chain` who fell next → `business` + `news` why this company was hit hardest → `stats`/`bars` → what to watch → `outro` |

On weekends and holidays the patterns are optional: a recap or preview with `list` scenes is fine, still 60–90 s;
add a `business` or `chain` scene only where it fits the story.

Scene types (every scene needs `"narration"`; the scene lasts as long as its narration):

| type | fields | use for |
|---|---|---|
| `hook` | `ticker`, `name` (e.g. "NVIDIA · เอ็นวิเดีย"), `change_pct` (number or null), `headline` (≤ 40 chars) | opening about one company |
| `hook` (market-wide, no `ticker`) | `kicker` (big word, ≤ 10 chars, e.g. "สัปดาห์หน้า", "สรุปสัปดาห์"), `name` (sub-line), `badge` (short highlight, e.g. "S&P ▲5.6%" or "งบ 8 บริษัท"), `icon` ("calendar" / "chart" / "news"), `headline` | weekend / holiday / market openings: always fill `kicker` and `badge` so the first frame is never empty |
| `stats` | `title` (optional), `items`: up to 3 × `{label, value, sub, trend: "up"/"down"/""}` | key numbers (revenue, EPS vs estimate, price, market cap, P/E) |
| `bars` | `title`, `unit`, `labels` (≤5), `values` (numbers, same length), optional `value_labels` | quarterly revenue / net income trend from `quarters` |
| `news` | `headline` (≤ 60 chars), `bullets` (≤ 3 short lines), `source`, optional `ticker` | the reason / the news |
| `list` | `title`, `items`: up to 5 × `{ticker, name, value, trend}` | weekly gainers/losers, next week's earnings |
| `business` | `ticker` (optional, shows its logo), `title` (≤ 30 chars, e.g. "ออราเคิลทำอะไร?"), `items`: 2–3 × `{icon, label (≤ 22 chars), sub (≤ 34 chars)}`, optional `fact`: `{label, value}` | what the company does, in beginner words. `icon` is one of: `cloud`, `chip`, `phone`, `car`, `pill`, `building`, `cart`, `money`, `factory`, `people`, `ad`, `game`. `fact.value` must come from `data.json` (e.g. latest quarterly revenue `"$19.3B"`, market cap) |
| `chain` | `title` (e.g. "โดมิโนล้มทั้งแถว"), `from`: `{label, note, ticker?}` (the first domino; may be a company that is not listed, like OpenAI, or an event like "เฟดขึ้นดอกเบี้ย"), `nodes`: 2–4 × `{ticker, value, trend, note (≤ 16 chars)}` | the ripple effect: who else moved because of the same news and why (`note` = their link, e.g. "ขายชิป", "ลูกค้าหลัก"). Node `value` like `"▼7.8%"` must match that ticker's change in `data.json` (`primary`, `backups`, `peers_today`, `top_movers`, `selection`, `week`): the validator checks. Only use tickers that are in `data.json` |
| `outro` | `cta` (default "กดติดตาม") | always last |

Each scene lasts as long as its narration, so animated scenes need enough words: `bars` ≥ 45 characters, `stats` ≥ 45, `business` ≥ 50, `list` ≥ 60, `chain` ≥ 60 (the validator checks).

Every `ticker` you use must have a logo in `assets/logos/<TICKER>.png` (the validator checks). The data workflow only offers tickers that have logos.

Values on screen: keep them short, e.g. `"$57.0B"`, `"$1.30"`, `"+62% จากปีก่อน"`, `"คาด $1.25"`, `"▲12.4%"`.
Convert revenue from `data.json` (raw US dollars) to billions for bars: `57006000000 → 57.0` with `"unit": "พันล้านดอลลาร์"`.
Quarter labels: use the period end dates, e.g. `"ก.ย.68"` or `"Q3'25"`.

A complete example is in `episodes/_sample/script.json` (its numbers are fictional).
