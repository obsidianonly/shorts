# Longer, deeper Shorts (60–90 s) — design

Approved by the owner on 2026-12-05.

## Problem
Videos feel short and shallow. The validator caps narration at 600 characters (45 s) and recent scripts hit the cap
every day (565–581). Every episode uses the same shape (hook → stats → news → outro), answers only "what happened",
and is mostly text boxes and numbers.

## Decisions
- Length: **60–90 s** → narration **720–1,080 characters** (voice ≈ 12 chars/s, measured on the first real run: 1,129 chars = 94 s). Normal day 800–950. Scenes 5–9.
- Extra content: **who the company is** (what it sells, to whom) and **the ripple effect** (who else is hit and why).
- Presentation: **new visuals** + **varied storytelling**.

## Writing (automation/ROUTINE.md)
- Three story patterns, chosen per story; do not use the same one 3 days in a row:
  - ปริศนา (mystery): question → business → clues (numbers) → reveal cause → chain → what to watch.
  - หักมุม (twist): what you'd expect → what happened → business → why it diverged → chain → what to watch.
  - โดมิโน (domino): the first domino → chain → why this company fell hardest → business → what to watch.
- A mid-video retention line ("แต่ที่น่าสนใจกว่านั้นคือ…").
- Research: at least 6 searches (adds: big customers/partners; other companies affected).
- Weekends/holidays: also 60–90 s; business/chain scenes only where they fit.
- `script.json` gets an optional `"pattern"` field (`mystery` / `twist` / `domino`) so the writer can check the last 2 days.

## New scene types (render/engine.js)
### `business`
Fields: `ticker` (optional), `title` (≤ 30 chars, e.g. "ออราเคิลทำอะไร?"), `items` 2–3 × `{icon, label (≤ 22), sub (≤ 34)}`,
optional `fact` `{label, value}`. Icons: cloud, chip, phone, car, pill, building, cart, money, factory, people, ad, game.
Cards drop in one by one. `fact` value must come from data.json (writer's rule, same as stats).
### `chain`
Fields: `title`, `from` `{ticker?, label, note?}` (the first domino; may be a non-listed name like OpenAI),
`nodes` 2–4 × `{ticker, value?, trend, note (≤ 16)}`. The source stamps in, arrows draw one by one, nodes pop in
with red/green change. Node `value` percentages must match a change in data.json (validator checks).

## Validator (pipeline/validate_script.py)
- 720–1,080 chars, 5–9 scenes, new types accepted.
- business: 2–3 items, icon in the allowed set, narration ≥ 50.
- chain: `from.label` present, 2–4 nodes each with ticker + logo; any `%` in a node value must equal a change for that
  ticker found in data.json (primary, backups, peers_today, top_movers, selection, week gainers/losers) within 0.05;
  narration ≥ 60.

## Video build (pipeline/make_video.py)
Warning outside 55–95 s; hard stop above 120 s (was 58 s).

## Testing
Re-write the 2026-12-04 Oracle episode in the new format as `episodes/_preview_long_2026-12-04`, render it with
`--silent` locally and send the owner the mp4. Optional private YouTube upload to hear the voice.

## Rollout
After the owner approves the preview: open a PR to `main`; the next 05:00 run uses the new format.
