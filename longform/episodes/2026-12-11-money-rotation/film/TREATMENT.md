# TREATMENT: เงินย้ายบ้าน ในหุ้นอเมริกา (body film, 6 chapters)

Long-form episode on money rotation between US stock sectors. This folder is only the **body film**; the
opening, interludes and closing are the pipeline's frame pages with the host character.

## Style: Isometric Infographic (`iso-infographic`)

Same style as the channel's earlier long-form episode (2026-12-06-tech-web), so the series looks consistent.
The iso engine (`iso.js`) is that episode's copy of the library's style engine (MIT, see CREDITS).
Kept from the style: true 30° isometric that never rotates, three tones per face, pale ground with a dot
lattice, one hue per meaning (green = up, red = down, gold = cash, blue = ฝั่งรุก, purple = ฝั่งรับ),
focus + context by greying everything except the subject, labels with a halo, subtitle zone kept clear.

## Three candidate structures

1. **One sector city (chosen).** Eleven sector towers on three plates (ฝั่งรุก / กลุ่มอื่น / ฝั่งรับ) and a gold
   cash vault, the same in every chapter. Tower heights are the number being spoken (2022 returns, YTD, the
   month of November, six months, 10 Dec, fund flows, P/E), and gold coins fly from tower to tower when the
   narration says money moves. A card on the right holds the exact figures and the source. The viewer learns
   one map in chapter 1 and every later chapter re-uses it, which is exactly the "money moves between
   neighbourhoods" idea of the episode.
2. **A river of money.** Money as water flowing between basins. Strong metaphor (the script uses it once), but
   eleven basins with levels are harder to read than towers, and the fund-flow and P/E chapters don't fit water.
3. **Pure chart deck.** Bar charts and number cards only. Accurate but flat for ten minutes; the rotation
   (movement) is the story and charts don't show movement.

## Beats

Each chapter is a list of beats in film.js (`CH_BEATS`); a beat starts when the narrator says its `say`
phrase (LF.at on the per-character voice times). Every number on screen goes through `N(fact, value)`, which
checks it against data.json.
