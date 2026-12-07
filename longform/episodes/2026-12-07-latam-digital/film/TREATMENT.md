# TREATMENT: 3 หุ้นละตินอเมริกาในตลาดสหรัฐ (body film, 6 chapters)

Weekly long-form episode 2026-12-07 for the channel หุ้นอเมริกา. This folder is only the **body film** (the
pictures behind the six chapter narrations, `index.html?ch=N`). The opening, interludes and closing are the
pipeline's frame pages with the host น้องกราฟ; they are not drawn here.

## Style: Silkscreen Travel Poster (`silkscreen-poster`)

Kept from STYLE.md: opaque flat inks, 4–6 per poster, no gradients (skies are stepped bands), no line work
(a shape's edge is where an ink stops), registration offsets and overprint slivers, cream paper with fibres
and pinholes, one bright accent ink per poster used for the key number, values light far → dark near, a
**dark information band / ticket printed last** carrying the numbers, a new scene per subject, layers pulled
by a ragged squeegee front (linear, never eased), **no fades anywhere**: things arrive by a pull, a stamp or
a registration snap, and leave when the next poster is printed over them by a diagonal squeegee sweep.

Language on screen: Thai only (the film's language; DIRECTOR §1). The style's condensed display face has no
Thai, so names and values use **Mitr Bold** (the channel's geometric Thai sans, OFL) and labels Mitr Medium;
Itim for the rare hand-written aside. Thai is never letter-spaced (tracking breaks vowel and tone marks);
only Latin tickers are tracked out. Thai lines are written as explicit chunks (rows), never auto-wrapped, so
no word is ever split (the pilot's approach).

Subtitles: the pipeline's `LF.drawSubs` layer, restyled as STYLE §4 asks: a **printed strip** (flat near-ink
band, square corners, cream Mitr) at the foot. Nothing important is drawn below y = 880.

## Three candidate structures

1. **A poster run per company (chosen).** Each chapter is a run of full-bleed prints in one colourway: ch1 a
   tropical map print, ch2 MercadoLibre yellow/blue, ch3 the *same* MercadoLibre template re-inked in a storm
   palette (same company, the tough view), ch4 Nu purple, ch5 dLocal teal/orange, ch6 everything hung on one
   wall as the scorecard. A new subject = a new print swept in behind the squeegee; every fact = one pull.
2. **One map, re-inked.** A single South America print that is re-inked for each company and each risk. Strong
   series logic, but business models (warehouse, bank, pipes) do not live on a map; five chapters of the same
   coastline would be static.
3. **The receipt.** One long till receipt printed line by line through the whole episode, each company a
   section, the scorecard its total. Very readable, but it is a typography film, not a silkscreen one: no
   scenes, no layers, no colour.

Why 1: the episode is a comparison of three businesses, and STYLE §3 says "a series = one template, a new
palette per item; re-inking the same geometry is a statement". Colourway per company lets the viewer know
whose numbers they are reading without a caption, and the final wall pays off the whole series.

## Logline and arc

*สามบริษัท สามชุดโปสเตอร์ บนแผ่นดินเดียวกัน: ร้านค้า ธนาคาร และท่อส่งเงิน พิมพ์ทีละสี ทีละตัวเลข
แล้วแขวนรวมเป็นตารางคะแนน*

- Setup (ch1): a map print of Latin America is built ink by ink: the unbanked, the phone, Pix; then a storm
  re-ink for the risks (Selic 15 % stamp, currencies); the 39 % → 52.4 % bar is the native **palette re-ink**
  (same bar, dollar ink → local-currency ink, and it grows); three tickets name the three roles.
- Development (ch2–5): one company per run. Each run starts with its emblem print (warehouse, purple card,
  pipes), then one print per subject; numbers always land in the dark band or ticket.
- Turn (ch3, ch5): the strong colourway is re-inked dark for weaknesses (margin squeeze, the TPV/gross-profit
  squeeze clamp).
- Ending (ch6): the **series wall**: a printed table with the three colourways as columns, marks stamped row
  by row as the narrator rates each company, then the shared-risk storm band across all three and three
  "numbers to watch" tickets.

## Benchmark

- Learn from: WPA national-park screen prints (4–6 inks, stepped skies, a dark info band); Fifty-Nine Parks
  (one template, a new palette each); Isotype (identical icons that add up: people, boxes, dots).
- Do not take: any real poster composition, park lettering, agency names; no real company logos except the
  three supplied by the owner (`logos/`); rivals (Shopee, Temu, Amazon) are generic silhouettes + plain names.

## Template (every print)

- 1920×1080 full-bleed. Sky: stepped bands (flat colour, thinning stripes, next colour). Sun / accent rings
  where a subject needs a light source.
- Header printed into the sky (Mitr Bold 64–96, near ink or paper by contrast), top-left from y ≈ 90.
- Chapter tab top-left (y 24–66): "บทที่ N" + title, small, near ink.
- Art area: mid and near inks, the subject ≥ 1/3 of frame height at key moments.
- **Info band** (dark near ink) at y ≈ 690–880, or a **ticket stub** at the right: big value (Mitr Bold
  64–96, accent or paper), unit + label (Mitr 24–30, paper). Items print left to right.
- Foot y > 880: only ground / band colour + the printed subtitle strip.

Colourways (sky1, band, far, mid, near, accent):
- ch1 tropical map: `#F7E1B5 #F2A65A #3FA89A #1F6F78 #1B2B3A #FFD23F`, storm re-ink `#D9DEE3 #8E9AAF #5B6C8F #3A4766 #1C2233 #F0533A`
- ch2 MercadoLibre: `#FFF4C2 #FFE14D #7FA8F0 #2F57C9 #142155 #FF6A3D`, Mercado Pago ink `#22B3E6`
- ch3 MercadoLibre storm: `#EFE4CC #E7A43A #8A97B3 #3B4C79 #1A1F36 #EE4B3B`, strength stamps `#2E9E6A`
- ch4 Nu: `#F3E8FA #D2A8F0 #A15FE0 #820AD1 #2B0B47 #FFC542`, mint `#3DD9A4`
- ch5 dLocal: `#E5F2EF #86D0C0 #3F9E9B #1D5D77 #0F2A3A #FF8A3D`
- ch6 wall: paper `#F4ECDA`, ink `#22252E`, red `#E8553D`, column inks = the three colourways.

## Shot list and beat sheet

The camera stays inside the print (full-bleed): locked full sheet with a slow push (≈ 3 %) per print so the
frame never sits dead; a fast push to the band for the key number; the diagonal squeegee sweep between prints;
a registration slip → snap before key stamps; ch6 is a lateral dolly along the wall, then a pull-back.
Each row = one print; the phrase in quotes is the spoken cue the layer is keyed to (`say`).

### Ch1 ทำไมต้องละตินอเมริกา (≈ 80 s)
| # | Print | Layers (cue) | Why |
|---|---|---|---|
| 1.1 | Map print (tropical) | sky bands + sun rings (0); coastline of Mexico → South America, no borders (0.4 s); header "ละตินอเมริกา"; bank with a red cross-stamp "เข้าไม่ถึงธนาคาร" ("เคยเข้าไม่ถึงธนาคาร"); three chips "เปิดบัญชียาก / ขอบัตรเครดิตยาก / ค่าธรรมเนียมแพง" (each spoken) | the problem first |
| 1.2 | same | phone pulled over the map ("พอสมาร์ตโฟนมาถึง"), "ข้ามขั้น" arrow; "เหมือนพร้อมเพย์ของไทย" chip ("พร้อมเพย์"); Pix: lightning between two phones over Brazil ("Pix") | the leap |
| 1.3 | Storm re-ink | sweep re-inks the map in storm inks ("แต่สนามนี้ก็มีความเสี่ยง"); tags ค่าเงินเหวี่ยงแรง / เงินเฟ้อ / ดอกเบี้ยสูง | re-ink = mood change |
| 1.4 | same | slip → snap stamp "Selic 15%" + "มิ.ย. 2025 · สูงสุดตั้งแต่ปี 2006" ("ขึ้นดอกเบี้ยนโยบาย") | key number |
| 1.5 | Currency print | three coins เรียล / เปโซเม็กซิโก / เปโซอาร์เจนตินา → $ (each spoken); coins shrink as the line says "อ่อนลง" | why dollar numbers lag |
| 1.6 | same, band | bar "นับเป็นดอลลาร์ 39%" ("MercadoLibre ปี 2025"), then **re-ink sweep**: bar in local ink grows to "ตัดผลค่าเงินออก 52.4%" | native move |
| 1.7 | Three tickets | MELI ร้านค้า + กระเป๋าเงิน / Nu ธนาคาร / dLocal ท่อส่งเงิน (each spoken) | the episode's map |

### Ch2 MercadoLibre: ห้างที่กลายเป็นธนาคาร (≈ 92 s)
| 2.1 | Warehouse print | warehouse + logo sign; "ก่อตั้ง 1999 · อาร์เจนตินา"; stamp "ร้านค้าออนไลน์ใหญ่สุดในละตินอเมริกา" | who |
| 2.2 | same, ticket | "รายได้ปี 2025 28.9 พันล้านดอลลาร์" ("บริษัทมีรายได้") | size |
| 2.3 | Two-engine print | band 1 (yellow) ค้าขาย 16.3 · +34% ("เครื่องยนต์แรก"); chips ค่าธรรมเนียม / ค่าส่ง / ค่าโฆษณา | engine 1 |
| 2.4 | Parcel print | box stack + buyers; band: 120 ล้านคน / 65 พันล้านดอลลาร์ / 2.4 พันล้านชิ้น (each spoken) | scale |
| 2.5 | Road print | van on a road, 16 centre icons stamped one by one ("ศูนย์กระจายสินค้าใหม่"); clock "75% ภายใน 48 ชั่วโมง" ("ส่งด่วน") | logistics |
| 2.6 | Two-engine print again | band 2 (cyan) Mercado Pago 12.6 · +46% "เร็วกว่าฝั่งค้าขาย" | engine 2 |
| 2.7 | Wallet print | five steps จ่ายบนเว็บ → กระเป๋าเงิน → บัญชีเงินฝาก → เครื่องรับบัตร → สินเชื่อ (each spoken); band 278 พันล้านดอลลาร์ / 78 ล้านคน | fintech |
| 2.8 | Credit print | stepped bar grows "พอร์ตสินเชื่อ 12.5 พันล้านดอลลาร์ · +90%"; receipts → magnifier "เห็นประวัติการซื้อขาย" | fastest part |
| 2.9 | Flywheel print | four nodes stamped on a loop as spoken, the route stamped segment by segment, then it spins | the model in one picture |

### Ch3 MercadoLibre: จุดแข็ง จุดอ่อน (≈ 78 s)
| 3.1 | Storm re-ink of the warehouse | strength stamp 1 "ครบในบ้านเดียว" (ร้านค้า/ขนส่ง/การเงิน); 2 "รายได้สองขา"; 3 "หนี้บัตรค้าง 15–90 วัน 4.4%" | strengths |
| 3.2 | Rival print | three silhouette posters Shopee / Temu / Amazon (each spoken), "บราซิล · เม็กซิโก" | competition |
| 3.3 | Price-tag print | tag "ส่งฟรีเมื่อซื้อครบ 79 เรียล" crossed → "19 เรียล"; arrows ยอดขาย ↑ / ค่าส่งกินกำไร ↓ | the trade-off |
| 3.4 | Bar print | operating income +22% (3.2 พันล้าน) vs revenue +39% bars | squeeze in numbers |
| 3.5 | Risk print | loan stack + warning "หนี้เสียอาจพุ่ง"; baton: Marcos Galperin → ประธานบริหาร, ซีอีโอใหม่ ต้นปี 2026 | risks |
| 3.6 | Three dials | อัตรากำไร / หนี้เสีย / ส่วนแบ่งตลาด (each spoken) | what moves the stock |

### Ch4 Nu: ธนาคารไม่มีสาขา (≈ 102 s)
| 4.1 | Purple-card print | card + phone; "บราซิล · 2013" | who |
| 4.2 | Crowd print | Isotype people; 131 ล้านคน, +17 ล้าน; บราซิล 113 ล้าน = 62% ของผู้ใหญ่; 86% ใช้งานทุกเดือน | reach |
| 4.3 | Bank-machine print | deposits in → loans out → ส่วนต่างดอกเบี้ย | how it earns |
| 4.4 | Result ticket | รายได้ 16.3 · +45%; กำไรสุทธิ 2.0 → 2.9 bars | results |
| 4.5 | No-branch street | branches greyed, Nu as a phone; 19.9% ค่าใช้จ่ายต่อรายได้, ROE 33% | strength |
| 4.6 | Two stacks | เงินฝาก 41.9 · +29%; สินเชื่อ 32.7 · +40% | balance sheet |
| 4.7 | Storm re-ink | "หนี้ค้างเกิน 90 วัน 6.6%"; two-edged: ดอกเบี้ยสูง / จ่ายคืนยาก | weakness |
| 4.8 | Mexico print | "15% ของผู้ใหญ่", "ใบอนุญาตธนาคาร 2025", "หนี้เสียสูงกว่าบราซิล"; drivers; Nu vs Mercado Pago | next step |
| 4.9 | Timeline strip | Berkshire 2021 "500 ล้านดอลลาร์" → 2025 "ขายออกหมด" | anecdote |

### Ch5 dLocal: ท่อส่งเงิน (≈ 117 s)
| 5.1 | Emblem print | logo plate; "อุรุกวัย"; "ไม่ได้ขายให้ผู้บริโภค" | who |
| 5.2 | Tangle print | US tower; ports บราซิล / ไนจีเรีย / อินโดนีเซีย; each: วิธีจ่ายเงิน / กฎหมาย / ค่าเงิน | the problem |
| 5.3 | Pipe print | one pipe from the tower to dLocal's manifold to the ports; flow in, flow back; IPO 2021 chip; % toll valve; "กว่า 40 ตลาด" + regions | the solution |
| 5.4 | Number band | 40.8 พันล้าน · +60%; รายได้ทะลุ 1 พันล้าน; กำไรสุทธิ 197 ล้าน · +63% | results |
| 5.5 | Strength print | NRR bar 100 → 144%; ปันผล 57.2 ล้าน; ซื้อหุ้นคืน 300 ล้าน | strengths |
| 5.6 | Squeeze print | wide pipe +60% clamped to narrow +37%; guidance 22.5–27.5% | the take-rate squeeze |
| 5.7 | Dot grid | 100 dots, 61 accent: ลูกค้า 10 อันดับแรก | concentration |
| 5.8 | Price-drop print | stepped line, cliff "ร่วงราว 50% ในวันเดียว" (2022) + stamp "บริษัทปฏิเสธ" | volatility |
| 5.9 | Link print | MELI → Pedro Arnt → dLocal thread; three logos joined; tug: เงินไหลผ่าน vs ค่าธรรมเนียมต่อดอลลาร์ | the drivers |

### Ch6 ตารางคะแนน (≈ 81 s), signature shot
| 6.1 | The wall | table printed row by row as the five topics are named; column heads in the three colourways |
| 6.2 | same | each company's column stamped when the narrator rates it; "เหมาะกับ" caption printed under it |
| 6.3 | Storm band | a dark band printed across all three columns: ค่าเงินท้องถิ่น · ดอกเบี้ย · การเมือง; "แบ่งสัดส่วนให้พอดี" |
| 6.4 | Three tickets | ตัวเลขที่ต้องดู: อัตรากำไร MELI / หนี้เสีย Nu / กำไรขั้นต้น dLocal; held to the end (≥ 4 s) |

Marks in ch6 are words and dots taken from the narration (e.g. "ใหญ่สุด", "เล็กสุด · ผันผวนสุด") and growth
numbers already spoken in ch2–5; no invented scores.

## Timing method

Every layer is keyed to the moment its subject is spoken: `cue(kw, after, fb, say)` = `LF.at(seg, say, after)`
on the voice's per-character times (`ct` in `lf/timings.json`); with old timings it falls back to the
subtitle keyword. A phrase that is not found is pushed to `window.CUEWARN` and logged `[CUEWARN]`;
`node longform/tools/cuecheck.mjs <ep>` must pass. Prints are resolved in order (each cue searched after the
previous one), so the film re-times itself to the real voice. Hold rule (STYLE §4): a print is not replaced
before max(1.8 s, chars/12 + 1 s) after its last item lands; the sweep is moved later if needed (the printed
numbers stay on screen until the next print sweeps in, normally 6–15 s).

## Cue map / sound

The body film has no score of its own: L2 mixes the voice with the episode's music track
(`Silent Partner - Spring In My Step`, upbeat) at 10 %. The narration is the cue map. Energy comes from
the print rhythm: a pull every 1.5–3 s, stamps that snap in with a squash, one sweep per subject, a spinning
flywheel and flowing pipes as loops. No foley (the long-form pipeline does not mix per-frame sound):
a known deviation from DIRECTOR §6.
