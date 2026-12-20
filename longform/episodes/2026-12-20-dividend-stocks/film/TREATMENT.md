# Treatment — หุ้นปันผลอเมริกา · Data Physicalization

Body film for the six chapters of `script.json` (frame pages are shared). Every number the narrator says
becomes a pile of real material on one studio table, exactly to scale: **brass coins are dividends** (cash paid
out), **brushed-aluminium plates are capital** (the price of the shares / money invested), a darker
**walnut base** carries the inlaid labels. A viewer who knows nothing about finance should read each idea in
one glance: "the coin pile grew", "the coin pile is a third of the plate stack", "this pile was cut in half".

## Three structures considered

1. **One long table, six stations.** A single walnut runway; each chapter is a station further down the
   table; the camera tracks laterally between them and the finished stations stay visible behind. Continuous,
   like the style asks (camera moves inside one set), and the pull-back at the end shows the whole lesson as
   one installation.
2. **A year-by-year paired climb** (price-only vs dividends reinvested, 1960 → 2025) as the spine of the
   whole film, every chapter hung on it. Beautiful, but we only hold sourced endpoints (no yearly series), so
   the climb would invent a path; it also leaves no room for J&J's quarterly cheque, the traps or the tax.
3. **A single dish that fills.** One round base where each chapter adds a ring of coins (pay-out, streak,
   compounding, crash, traps, tax) until a full dial. Elegant as an ending, too abstract for chapter 1.

## Choice

**1**, the long table, with one native move per chapter and the round dish (3) kept for the ending:

| Ch | Station on the table | Native move | What the viewer sees |
|---|---|---|---|
| 1 เงินปันผลคืออะไร | a profit stack splits | the unit close-up, the feed | a stack of profit plates; part slides to "keep / grow" , part becomes coins in the shareholder tray; J&J's four quarterly piles 1.30 → 1.34; 100 shares → 536 dollars; a calendar strip inlaid in the base: XD 26 May, pay 9 Jun; yield = coin pile ÷ plate stack (3 on 100) |
| 2 ขึ้นปันผลหลายสิบปี | three streak towers | paired climb (three series) | one piece per year of increases: P&G 70, Coca-Cola 64, J&J 64, every 10th piece brass; the 136-year payment line of P&G inlaid along the base; a 25-year ring = the Aristocrats rule; 40 equal stacks on a round base |
| 3 ปันผลทบต้น | two money towers + Buffett's coin | crane with the rising top, the last object | 10,000 → 1.14 M (price only) vs 7.58 M (reinvested), same plate unit, the reinvested tower rises past the frame; Coca-Cola: 1,300 M of plates bought once; dividend coins 75 → 704 → 816 M land beside it; "63%" engraved on the last coin; pull-up to the 28,000 M value tower |
| 4 ตลาดแย่ ปันผลช่วย | decade bars + hanging drops | locked three-quarter on two subjects | dividend share of return: 33% avg, 73% in the 1970s, 1.8%/yr in the 2000s; drawdown pits cut into the base −14.4 / −19 / −28.2; 100 → 17,375 vs 888 |
| 5 กับดัก | the yield trap | before/after on one stack | the plate stack halves (100 → 50) while the coin pile stays: the yield label jumps 3% → 6%; five quintile stacks; payout cups 72% vs 49%; Walgreens' quarterly coin falls 0.48 → 0.25 → nothing; Intel's stops; cutters 100 → 60 |
| 6 นักลงทุนไทย | the tax tray | unit close-up | a 1-dollar coin is sliced: 30% default vs 15% with the treaty; a W-8BEN card slides to the broker tray; J&J 536 → 456; an ETF dish of 40 small stacks; DRIP coins dropping back on the stack; final pull-back over the whole table |

Opening image of the body (ch1): macro on one brass coin landing on a plate. Ending (ch6): slow pull-back
over the whole table, every station lit, the coin piles reading as one landscape.

## Logline and arc

"ปันผลคือเหรียญที่บริษัทวางคืนให้เราทุกไตรมาส — และถ้าวางกลับลงไป มันจะสูงขึ้นเองทุกปี"
Setup: what a coin is (ch1) → the coins that never stop (ch2) → **turn:** coins put back grow a tower 6.6×
taller (ch3) → coins as a cushion (ch4) → the coin that lies (ch5) → the coin you actually keep (ch6).

## Benchmark

Learn: one unit = one object, said once on screen; exact counts; a reading pinned to its object; studio light,
long soft shadows, metal vs wood separating at a glance; growth by pieces landing, never by scaling.
Don't learn: the demo's story, its two spirals, its subject or its shots.

## Shots (per chapter, phrase-locked)

Camera grammar from the style's table: macro dolly (unit rule), low lateral track (from station to station),
locked three-quarter (comparisons: 3 vs 100, 1.14 vs 7.58, 72 vs 49, 15 vs 30), crane with a rising top (the
reinvested tower, Coca-Cola's value), pull-back to near top (each chapter's last line), slow orbit (ch2 title
of the three towers, the ending). The camera never stops (2–5 % creep on holds). No cuts inside a chapter;
chapter changes happen on the shared frame pages.

Every key action lands on the phrase that introduces it (`LF.at(seg, phrase)`), e.g. ch3: the price-only tower
builds on "แบบไม่เอาปันผลไปลงทุนต่อ", its reading on "1.14", the reinvested tower on "แต่ถ้าเอาปันผลไปลงทุนต่อ",
its reading on "7.58", the ratio verdict on "6.6".

## Units (written into FACTS via data.json)

- ch1 J&J: 1 coin = 2 cents of dividend per share (1.30 → 65 coins, 1.34 → 67 coins); 100 shares: 1 coin =
  10 dollars (536 → 54 coins, the reading says 536).
- ch1/ch5 yield: 1 plate = 1 dollar of price, 1 coin = 1 dollar of dividend (100 plates vs 3 coins).
- ch2 streaks: 1 piece = 1 year of increases (70 / 64 / 64).
- ch3: 1 plate = 100,000 dollars (1.14 M → 11 plates, 7.58 M → 76 plates); Coca-Cola: 1 plate = 100 M
  dollars of capital (1,300 → 13 plates; 28,000 M value → 280 plates), 1 coin = 25 M dollars of dividend
  (75 → 3, 704 → 28, 816 → 33 coins).
- ch4: 1 piece = 1 percentage point; 100 → 17,375 vs 888 dollars: 1 plate = 100 dollars (174 vs 9).
- ch6: one big coin = 1 dollar, sliced by area.

## Sound

The long-form pipeline mixes the narration with one background track from `longform/music/` (Summer Smile)
at −14 LUFS; the body film itself is silent. The style's material foley and ruler notes are therefore not
used (deviation); the silences before the turns are carried by the picture (a held frame before the 7.58
tower and before Walgreens' cut).

## Type and subtitles

- Numbers: a light grotesk is not available in the pipeline's Thai font set, so readings use IBM Plex Mono
  (values, units, years) and Mitr / Kanit for Thai labels; one accent (signal orange) for the verdict of the
  screen; ink near-black at two strengths on paper plates (~84 %).
- A reading = dot on the object, 1.4 px leader, material swatch, Thai label, value + unit.
- Source line in a corner away from the subtitles, small (Hartford Funds · SEC filings · Berkshire letter · IRS).
- Subtitles: the pipeline's layer, bottom-left on a paper plate with a 2 px ink rule (style §4).

## Deviations

- 30 fps from the long-form pipeline instead of 24.
- Rendered on the CI's software WebGL: quality is tuned for speed (shadow map instead of GTAO, no transmission
  pass, 1× sampling with light grain) — checked by frame time before production.
- Thai only; English stays in tickers and source lines.

## Thumbnail
New "photo" layout: a fixed-camera still of the ch2 coin staircase (`?ch=2&clean=1&cam=...`) as the background, two lines of type and a "70 ปี" badge (P&G, 70 straight years of increases). No logos.
