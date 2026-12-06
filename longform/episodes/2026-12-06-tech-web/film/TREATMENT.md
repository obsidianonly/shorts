# TREATMENT: แผนที่หุ้นเทคอเมริกา (body film, 6 chapters)

Weekly long-form pilot for the channel หุ้นอเมริกา. This folder is only the **body film** (the chapter visuals
behind the narration). The opening, interludes and closing are the pipeline's frame pages with the host
character น้องกราฟ; they are not drawn here.

## Style: Isometric Infographic (`iso-infographic`)

Candidates read: Isometric Infographic, Assembly-Line Diagram, Whiteboard Explainer, Halftone Dossier,
Swiss Motion Graphics (Visual Investigation skipped: it is cut from real footage).

Chosen: **Isometric Infographic**, because
- its `uses` list "Supply chains" and its grammar is exactly what the episode needs: one diorama where the
  whole system is visible at once, a camera that pans and zooms over it, focus + context ("everything greys
  except the subject"), circular insets, Isotype numbers that add up, and a scale reveal.
- the narration itself is a river metaphor (ต้นน้ำ / กลางน้ำ / ปลายน้ำ): an isometric board with three
  terraces and a river is the picture of that sentence. Strata at the board edge = the three tiers.
- it is pure Canvas 2D (no WebGL), deterministic, cheap to render for 10 minutes of picture.
- Assembly-Line is one-direction and one-cargo; our story has three directions of flow (goods down, money
  up, investment sideways) and a ripple that can run either way. Swiss is too abstract for 23 companies;
  Whiteboard and Halftone carry less structure for a recurring map.

Fixed by STYLE.md and kept: true 30° isometric that never rotates, three tones per face (no outlines on
solids), 2 px ink only for infographic furniture (pins, leaders, routes, rings), pale ground with an iso dot
lattice, one hue per meaning, focus + context by desaturating to warm grey, solids arrive by motion (never by
alpha), squash on landing, a line always leads movement, log-interpolated zoom, labels with a halo,
subtitle zone clear, "NOT TO SCALE" on the legend.

Language on screen: Thai (Mitr Medium/Bold, geometric sans, OFL: the Thai counterpart of the style's
geometric sans) with English tickers in the same family. The subtitle is restyled as the style's map label
(pale card, ink border) on top of the pipeline's `LF.drawSubs` layer.

## Three candidate structures

1. **One map, six zooms (chosen).** The same diorama in every chapter. Ch1 builds it terrace by terrace;
   ch2–4 push into one terrace each; ch5 lifts magenta money arcs over the whole map; ch6 knocks dominoes along
   three routes across it. The viewer learns one geography once and every chapter adds a layer.
2. **Follow one dollar.** A single coin tracked (ring) from a cloud's capex budget up through Nvidia, TSMC
   and ASML and back as investment. Strong as a Short, but a 10-minute body needs room for 23 companies and
   three ripple chains; one coin cannot visit all of them without detours.
3. **Two boards: today and the shock.** Left board = the web as it is, right board = after one company
   falls, alternating. Clear before/after, but it spends half the picture on hypotheticals while chapters
   1–5 are about facts.

Why 1: the episode title is "แผนที่" (map). A recurring map is what a weekly series can reuse (the
next episode can redraw the same terraces with other companies), and the domino payoff only lands if the
viewer already knows where every building stands.

## Logline and arc

Logline: *ทุกบริษัทเทคอเมริกายืนอยู่บนแม่น้ำสายเดียวกัน เงินไหลขึ้น ชิปไหลลง และเมื่อตัวหนึ่งล้ม แรงกระแทกวิ่งตามเส้นเดียวกันนั้น*

- Setup (ch1): an empty board; the river draws itself; three terraces rise; 23 buildings land; money runs back
  upstream as a green line, 725 พันล้าน of capex in coin stacks.
- Development (ch2–4): push into each terrace; each company says one number, drawn as icons.
- Turn (ch5): the arcs stop being one-way. Magenta loops: seller pays customer, customer pays seller. The
  map tangles. Scale reveal: 1.4 ล้านล้าน of commitments vs ~70 พันล้าน of revenue as two Isotype walls.
- Ending (ch6): three domino runs across the same map. Each falling tile turns a building red. Last: the
  three questions as the legend; the board calms back to its colours ("ยังโตอยู่").

## Benchmark

- Learn from: Kurzgesagt (one push forward per step, a change of scale when a number is too big);
  Isotype / Gerd Arntz (identical icons that add up); *SimCity 2000* (a floating cutaway board where the
  whole system is visible); the NYT/Bloomberg "who owns whom" network graphics (a fixed node map that
  changes edge colours by relation).
- Do not take: their characters, icons, palettes, any specific chart layout, any music.

## The map (one world, used by all chapters)

- World units: river along +x (screen down-right). Three terraces (boxes) side by side along x:
  upstream x 0–10 (top z = 3), midstream x 10.6–20.6 (z = 2), downstream x 21.2–33 (z = 1). y 0–10.
  The front faces show strata (bands per tier). A thin river channel runs along y ≈ 5 and drops as a
  waterfall at each terrace edge: the river is the goods line.
- Buildings per role, each with its tell-tale silhouette:
  machine (ASML: box + lens cylinder), fab (TSMC, Samsung, Intel: sawtooth roof + chimney), memory
  (SK Hynix, Micron: stacked HBM slabs), chip designer (Nvidia, AMD, Broadcom, Marvell, Arm: a chip with pins on
  a plinth), assembler (Dell, Super Micro: server racks), cloud (Microsoft, Amazon, Google, Oracle, CoreWeave:
  data-hall with roof fans), user/product (Meta, Apple, Tesla: tower), AI lab (OpenAI, Anthropic: tower +
  sphere).
- Each building carries a pin: dot → leader → card with the logo (from `assets/logos`) and the name.
  Companies without a usable logo file (TSMC, Samsung, SK Hynix, Arm, OpenAI, Super Micro) get a text card.
- Colour = meaning (never reused):
  - terraces/buildings: upstream slate-teal, midstream electric blue, downstream violet
  - amber = goods (chips, machines) flowing downstream
  - green = money paid for goods (flows upstream)
  - magenta = investment / loan / stake
  - red = the shock (chapter 6 only)
  - warm grey = context (desaturated)
- Arcs: 3D arcs between buildings (ink-edged, colour by relation) that draw from the source to the target
  (a line leads), then small tokens travel along them (amber chips down, green coins up, magenta coins).
- Numbers: every number drawn is read from `film/data.json` by fact id at runtime (`num(fact, i)` returns
  `facts[fact].numbers[i]`, and stops the film with an error if it is missing). Isotype keys are stated on
  screen (e.g. "1 กอง = 10 พันล้านดอลลาร์").

## Timing method

Each chapter's visuals key off the narration. A beat names the spoken phrase that *introduces* its picture
(`say`, e.g. the ch4 Alphabet beat says `'อัลฟาเบต'`, not the later number `'51.4'`); `cue(kw, after, fb, say)`
returns the moment that phrase is spoken after the previous beat, from the voice's measured per-character
times (`LF.at` on `ct` in `lf/timings.json`, voice v2). With old timings (no `ct`) it falls back to the old
subtitle keyword `kw`, located proportionally inside its cue (an estimate). A phrase missing from the text is
reported in `window.CUEWARN` and falls back too. `beatTimes()` (chapters.js) lists the resolved beat times.
Seconds below are from the first L1 voice (filled in after `lf/timings.json` existed).

## Shot list (per chapter)

Framing words: WIDE = whole board, TERRACE = one terrace fills the frame, CLOSE = one or two buildings,
INSET = circular frame-in-frame. The camera is always the same isometric projection; moves are pans and
log zooms of the world centre.

### Ch1 ทำไมต้องรู้แผนที่นี้ (overview)
| # | On cue | Framing / move | Action | Why |
|---|---|---|---|---|
| 1.1 | 0 | WIDE, slow push | empty board on the lattice; the river line draws from upstream to downstream; three terraces rise from below by motion on "ต้นน้ำ / กลางน้ำ / ปลายน้ำ" | the river metaphor made literal; a line leads |
| 1.2 | "ASML" (line 2) | pan to upstream, TERRACE | ASML, TSMC, SK Hynix, Samsung land with squash; pins + logos | names land when spoken |
| 1.3 | "Nvidia" (line 3) | follow the river down | midstream buildings land | follow along a route = process |
| 1.4 | "ไมโครซอฟท์" (line 4) | follow down | downstream buildings land (incl. OpenAI, Anthropic) | |
| 1.5 | "เงินไหล" | WIDE | green money line runs back upstream above the river | the reverse direction is the point |
| 1.6 | "อเมซอน", "อัลฟาเบต", "เมตา", "ไมโครซอฟท์" | TERRACE downstream | coin-stack Isotype grows beside each of the four buildings (1 กอง = 10 พันล้าน; low ends) with labels 220 / 195–205 / 135–145 / 175 | numbers drawn, not stated |
| 1.7 | "725" | pull out slightly | the four piles slide together into one counter: 725 พันล้านดอลลาร์ ในปีเดียว | Isotype adds up |
| 1.8 | "แคปเอ็กซ์" | hold, INSET | circular inset with three icons ตึก / ชิป / เซิร์ฟเวอร์ | definition card, short |
| 1.9 | "Nvidia ปีงบ" | follow green line up to Nvidia, CLOSE | Isotype bar: 215.9 total vs 193.7 data centre (focus colour) | where the money lands |
| 1.10 | "แรงสะเทือน" | fast log pull-out to WIDE | a pulse runs along every link | scale reveal; sets up ch6 |

### Ch2 ต้นน้ำ: ใครผลิตชิป
| 2.1 | 0 | push from WIDE into upstream TERRACE | focus + context: only upstream keeps colour | entering the tier |
| 2.2 | "ASML" | CLOSE on ASML + ring | "เจ้าเดียวในโลก" ring around the machine | the monopoly |
| 2.3 | "EUV" | INSET | EUV machine close-up (lens, wafer, light beam) + "≈250 ล้านดอลลาร์ / เครื่อง" | explain jargon with a picture |
| 2.4 | "ลูกค้า" | TERRACE | amber arcs ASML → TSMC, Samsung, Intel; 100-cube grid fills 61.2% + "ยอดขาย 32.7 พันล้านยูโร" | concentration as icons |
| 2.5 | "TSMC เป็นฟาวน์ดรี" | pan to TSMC | arcs from Nvidia and Apple (orders) into TSMC, chips back along the river | foundry explained by arrows |
| 2.6 | "19%" / "แอปเปิล 17%" | CLOSE | two cube columns morph 12→19 (Nvidia) and 22→17 (Apple); they cross | the overtake is the story |
| 2.7 | "AMD" | TERRACE | arcs AMD → TSMC and Broadcom/Google → TSMC | more customers |
| 2.8 | "46.72" | CLOSE TSMC | revenue slab 46.72 with 68% HPC part lit | |
| 2.9 | "60 ถึง 64" | pan TSMC → ASML | green arc TSMC → ASML carrying coins "60–64 พันล้าน" | money climbs further upstream |
| 2.10 | "HBM" | CLOSE SK Hynix, cutaway | cut line → skin slides → HBM slabs stacked next to a chip | cutaway native move |
| 2.11 | "50%" | TERRACE | three cube piles: SK Hynix 50 / Samsung 33 / Micron 18 + stamp "จองเต็มถึงปี 2029" | |

### Ch3 กลางน้ำ: ใครออกแบบ ใครประกอบ
| 3.1 | 0 | follow river from upstream down into midstream TERRACE | only midstream in colour | |
| 3.2 | "Nvidia ออกแบบ" | CLOSE Nvidia | revenue column 115.8 with "+103%"; data-centre part 107.6; ghost column "≈130" next quarter | |
| 3.3 | "ลูกค้าตรง" | INSET | two faceless buildings with "?" pins: 22% and 14% | unnamed customers |
| 3.4 | "60.1" | pan down the green arcs | 107.6 splits into 60.1 (to the four clouds) and 47.5 (to CoreWeave, labs, enterprises) | where Nvidia's chips go |
| 3.5 | "AMD" | CLOSE AMD | 8.5 / +97%; amber arcs to OpenAI, Meta, Oracle | |
| 3.6 | "ชิปสั่งตัด" | CLOSE Broadcom | amber arcs to Google, Meta, OpenAI; 16.7 / +221% | custom chips |
| 3.7 | "มาร์เวล" | CLOSE Marvell | arc to Amazon "สัญญา 5 ปี"; 84% ring | |
| 3.8 | "อาร์ม" | CLOSE Arm | dashed blueprint arcs to Nvidia, Amazon, Google ("แบบซีพียู") | licensing is a different kind of line |
| 3.9 | "เดลล์" | CLOSE Dell, locked | crates accumulate in a queue: 132.3 พันล้าน ค้างส่ง | locked frame while things accumulate |
| 3.10 | "ซูเปอร์ไมโคร" | CLOSE SMCI | 19.9; one customer = 44% (cube grid) | |

### Ch4 ปลายน้ำ: ใครจ่ายเงินซื้อ
| 4.1 | 0 | follow river to downstream TERRACE | only downstream in colour; two kinds of buyer: เช่า (cloud) vs ใช้เอง (Meta) | |
| 4.2 | "AWS" | CLOSE Amazon | 46.0 / +39%; backlog 578 as a tall ghost stack | |
| 4.3 | "Azure" | pan | Microsoft +48%; Google Cloud 30.7; Alphabet capex 51.4 coins leave toward midstream | |
| 4.4 | "ออราเคิล" | CLOSE Oracle | +121%; RPO 664 ghost stack; then a red-free warning: FCF bar below zero "−5 พันล้าน" | |
| 4.5 | "แอปเปิล" | CLOSE Apple | arc to TSMC (17%); Gemini arc Apple → Google "≈1 พันล้าน/ปี" | |
| 4.6 | "20 พันล้าน" | same | reverse arc Google → Apple "20 พันล้าน (2022)" | both directions |
| 4.7 | "เทสลา" | CLOSE Tesla | arcs to TSMC and Samsung "16.5 พันล้าน ถึงปี 2033" | |
| 4.8 | "ทั้งลูกค้าและคู่แข่ง" | pull out to WIDE | arcs from Google/Amazon/Meta/Microsoft both to and from midstream (they make chips too) | the tension for ch5 |

### Ch5 เส้นเงิน: ใครลงทุนในใคร
| 5.1 | 0 | WIDE, map greys | magenta legend chip appears: เงินลงทุน / เงินกู้ | a new kind of line |
| 5.2 | "ไมโครซอฟท์กับ OpenAI" | CLOSE | magenta arc MSFT → OpenAI "27% ≈135 พันล้าน"; green arc OpenAI → Azure "250 พันล้าน" | |
| 5.3 | "625" | INSET | RPO 625 as 100-cube grid, 45% magenta | |
| 5.4 | "แอนโทรปิก" | pan | Amazon → Anthropic "25", Anthropic → AWS ">100 / 10 ปี" | |
| 5.5 | "กูเกิล" | same | Google 40, Nvidia 10, Microsoft 5 into Anthropic; Anthropic → Azure 30 | |
| 5.6 | "ดีลวงกลม" | CLOSE diagram on the map | a loop: seller → money → customer → buys → seller, tokens circling | the native loop |
| 5.7 | "100 พันล้าน" | CLOSE Nvidia–OpenAI | 100 ghost column, 30 solid | plan vs actual |
| 5.8 | "160 ล้านหุ้น" | CLOSE AMD–OpenAI | warrant card "160 ล้านหุ้น · 1 เซนต์" ↔ "6 กิกะวัตต์" | |
| 5.9 | "คอร์วีฟ" | CLOSE Nvidia–CoreWeave | 2 + 6.3 arcs both ways | |
| 5.10 | "หนี้" | CLOSE Oracle | OpenAI → Oracle 300; Oracle raises 45–50 | debt line |
| 5.11 | "บลูโอวล์" | CLOSE Meta | JV block: 27 debt, Meta 20% | |
| 5.12 | "1.4 ล้านล้าน" | fast log pull-out | Isotype scale reveal: 140 coin stacks (1.4 ล้านล้าน) vs 7 (≈70 พันล้าน/ปี) | signature number shot |

### Ch6 โดมิโน: ใครล้ม ใครโดนต่อ
| 6.1 | 0 | WIDE | a row of domino tiles stands along each of three routes (not yet named) | sets the game |
| 6.2 | "สายแรก" | follow tiles upward | chain 1: clouds → Nvidia (60.1 / 107.6) → TSMC 19% + SK Hynix 50% → ASML 61.2%; each tile falls, the building it hits shakes and turns red | domino = tracked subject |
| 6.3 | "ยิ่งขึ้นต้นน้ำ" | pull out | the red funnel narrows toward ASML | |
| 6.4 | "สายที่สอง" | pan to OpenAI | chain 2: OpenAI → Microsoft (45% of 625) → Oracle (300, FCF negative) → AMD 6 GW, Broadcom 10 GW, Nvidia 30 | |
| 6.5 | "ด้านมืด" | WIDE | magenta loops pulse red | |
| 6.6 | "สายที่สาม" | follow river down | chain 3: TSMC/HBM → Nvidia → Dell 132.3 + Super Micro 44% → the clouds slow | |
| 6.7 | "บทเรียน" | WIDE, calm | three-line legend: ใครเป็นลูกค้า (amber) · ใครเป็นคนขาย (green) · ใครมีเงินผูกอยู่ (magenta) | end frame is the legend |
| 6.8 | "ยังโตอยู่" | hold | red drains back to the terrace colours; "NOT TO SCALE · ข้อมูล ณ ต้นเดือนธันวาคม 2026" | an ending that echoes ch1 |

## Beat sheet / cue map

The body film has no score of its own: L2 mixes the voice with one channel music track at 10 % for the
whole episode. So the cue map is the narration: every reveal is keyed to its subtitle cue (above). Pace:
alternate CLOSE (numbers, held ≥ text ÷ 4.5 + 1.5 s) with moving pans; one acceleration per chapter
(the domino runs speed up tile by tile in ch6; the 1.4 ล้านล้าน wall in ch5 fills on accelerating
subdivisions).

## Sound design

Voice (Gemini TTS, from L1) + one music bed (pipeline). No foley in the body film: the long-form pipeline
does not mix per-frame events. Recorded as a known deviation from DIRECTOR §6.

## Subtitle and title design

- Subtitle: `LF.drawSubs` (pipeline, Mitr 46 px, shrinks to 34 px), restyled as a map label: pale card
  `#FBF8F1`, 2 px ink border, ink text, bottom-centre. Nothing else is drawn below y = 920.
- Chapter tag (top-left, small): "บทที่ N · <title>" as a pale pill with a tiny iso cube.
- Labels: Mitr Bold numbers (~48–64 px in CLOSE), units at half size, all with a ground-colour halo.
