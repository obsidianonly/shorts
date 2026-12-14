# Tesla ไม่มี SpaceX แล้ว เหลืออะไร? (Treatment, Blueprint style)

The body film: six chapters, each about 70–100 s, rendered one at a time (`?ch=N`). Opening, chapter cards and closing come from the channel's shared frame page.

**Idea.** Tesla is a machine on an engineering sheet. The merger would have bolted a rocket onto it; the deal failed, so the rocket comes off the drawing. What is left gets taken apart part by part. Each part is dimensioned with the money it really makes (from Tesla's 8-K, 10-Q and Q3 2026 Update). The last figure is the share price drawn as a dimensioned column: the part backed by the business today, and the part that is hope.

**Material.** One cyanotype sheet "TESLA, INC. / GENERAL ARRANGEMENT / REV. 12-2026" on a dark drafting table. White line work only. The one non-blue colour (stamp red) is used once, at the verdict in chapter 6. Numbers come only from `data.json`. There is no 3D rendering, and no real patent drawing or Tesla CAD is copied: the car, Megapack, Cybercab and robot are generic outline figures drawn for this film.

## Three structures

1. **One sheet, six figures (chosen).** Every chapter is a FIG. on the same sheet; the title block's revision rows fill in chapter by chapter.
   - ch1: FIG. 1, the general arrangement. Tesla plus a rocket in phantom line, joined by a dashed "MERGER" link. The link is struck through and the rocket is erased, leaving a small "SpaceX < 1%" balloon. Then two dimension lines: revenue > 100 vs profit 3.2, and a ×430 ratio.
   - ch2: FIG. 2, the car in side elevation. Revenue is split into a dimensioned bar of 73 / 16 / 10 %. Deliveries are a dimension that shrinks −2 %. A credits note gets struck through (417 → 113).
   - ch3: FIG. 3, a Megapack cabinet in oblique (the depth factor turns 0 → 0.5). Gauges show margin 33.1 % vs car 18.5 %. A factory capacity 50 GWh balloon.
   - ch4: FIG. 4, a Cybercab top view on a city grid; a route line draws itself and a miles counter climbs to ~2 M. FSD users as a bar 1.04 → 1.74 M.
   - ch5: FIG. 5, a humanoid robot drawn in phantom (hidden) line: it exists, but earns nothing. Cost dimensions grow beside it (R&D +69 %, capex 6.1 → 13.0). Profit shrinks.
   - ch6: FIG. 6, the share price as a column, ~349 tall. A section line cuts it at 80: below is solid hatching (business today), above is open hatching (hope ≈ 270). Analyst targets are tick marks 268 / 345. The red stamp lands in the title block.
2. **A teardown in reverse.** The full sheet starts drawn; parts are erased one by one until only the centre line (the price) is left. Rejected: erasing reads as "Tesla losing parts", which is the wrong message.
3. **Two sheets, one table.** Tesla+SpaceX and Tesla alone drawn side by side. Rejected: half the film would be about SpaceX, which the episode is not about.

**Opening (body ch1).** A single centre line crosses the empty sheet, then FIG. 1 drafts itself. **Ending (ch6).** The stamp lands, then a slow pull back to the whole sheet with all six figures and notes.

**Deviations from the style, and why.**
- Subtitles are a drawing-note box at the bottom left, not placed per shot. Viewers of this channel read subtitles at the bottom; the box keeps the style's double rules and "NOTE" cell.
- The sheet is 2D canvas, not WebGL. The longform contract and L2 render on CPU; 2D canvas is fast and deterministic.
- No foley: the long-form pipeline mixes voice and one music track only.

**Compared with the style's demo:** different subject (a company as a machine, not an invention), structure (one sheet, six figures), opening, ending and score. What is shared is the style grammar: drafting order, dimension lines, balloons and the stamp.
