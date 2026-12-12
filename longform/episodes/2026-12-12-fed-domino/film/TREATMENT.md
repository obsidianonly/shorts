# Treatment: โดมิโนดอกเบี้ย Fed (body film, Satellite Briefing)

Body film for six chapters (~9 min of the 10.9 min episode). Opening, interludes and closing come from the channel's
shared frame page. Thai narration (Gemini, from L1). 1920×1080, 24 fps.

## Three structures

1. **The domino route across America.** One satellite follows the rate decision from the Fed's roof in Washington
   to a Phoenix subdivision, Silicon Valley, then Lower Manhattan, diving into each place and climbing back out.
   Each chapter is one place, one reading. Readings arrive as measured hairline marks on the ground.
2. **One locked frame, time running.** Stay over the Eccles Building and run 2020→2026 as scans while numbers change.
   Strong for rates, but six chapters in one frame would be monotonous over 9 minutes, and nothing on that roof changes
   with rates.
3. **Before/after pairs.** Split screen 2021 vs 2023 for each place. This depends on visible change on the ground that
   the facts can't support (we can't prove from the imagery that a subdivision stalled because of rates).

**Chosen: 1.** It matches the script, which already travels DC → Phoenix → Silicon Valley → New York and back. The
ground is the setting, not the evidence. The evidence is the measured readings (FRED, Fed, JPMorgan filings), drawn
as the analyst's layer. We never claim the imagery shows a rate effect. Labels say what the place is, and the readings
say what was measured.

## Logline and arc

A quarter point announced on one roof in Washington travels across a continent: setup (ch1: what the Fed pressed),
three falling dominoes (ch2 homes, ch3 tech, ch4 banks), the turn (ch5: cuts set them back up, and colour returns to
the ground), the ending (ch6: a climb back to orbit, with the instruments the viewer can watch themselves).

## Benchmark (grammar only)

- Open-source satellite investigations: thin white lines on grey imagery, one claim per screen.
- *Powers of Ten*: a continuous change of scale with a readout.

Learn: the patience of the locked frame, single amber reading, scale bar and altitude as the camera. Don't take:
layouts, typefaces, any shot.

## Look

- Ground: NAIP / Sentinel-2 / MODIS plates in the analyst's grade (grey, toned, 3–65 %). True colour at orbit at the
  start of ch1 and ch6, and returning in ch5 when cuts set the dominoes back up (the native move "colour returns where
  the story turns").
- Marks: white hairlines with dark halo. Reticle lock-on, outline brackets on a place, leader-line labels in Thai,
  a range line from DC to each place on the continental plate (the domino path), and hairline time-series drawn
  as "measured" traces in a darkened locked frame.
- One amber reading (#FFBE55) per screen, right third: big number in condensed type, Thai label above, source note below.
- Instruments in screen space: altitude (km), scale bar, imagery credit, date stamp. Mono type.
- Subtitles: a transcript strip at bottom left (2 px white rule, dark plate fading right).

## Camera path (per chapter)

| ch | Places / moves | Readings |
|---|---|---|
| 1 | Orbit (USA, true colour → grade) → dive to DC region → city → Eccles block (reticle lock) → locked nadir with rate trace 2020–2026 | 0%–0.25% (2020), 11 hikes, 5.25–5.5%, 3.5–3.75%, 4–4.25%, 2% goal |
| 2 | Range line DC → Phoenix on the continental plate, whip to Phoenix region → dive to the subdivision edge | 2.65%, 7.08%, 7.79%, payment 1,612 → 2,877 (+78%), 7.23% |
| 3 | Whip pan west to the Bay → dive to Silicon Valley office parks; locked frame with yield trace and two bars (S&P −19.4% vs Nasdaq −33.1%) | 1.52% → 3.88%, −19.4%, −33.1% |
| 4 | Range line to New York → Lower Manhattan (JPMorgan readings), whip back to Santa Clara (SVB) with a countdown of the run | 52.3 → 66.7 → 89.3 bn, +71%; 21 bn, 1.8 bn loss, 40 bn in a day, 100 bn expected, closed 10 Mar 2023 |
| 5 | Climb to the continental plate; the domino path redraws backwards; colour returns | 4 hikes in 2023 yet +24.2%; +23.3% (2024), +16.4% (2025) |
| 6 | Locked continental frame with three instrument dials (10-year 4.93%, mortgage 7.23%, S&P 7,066), checklist marks, climb to orbit | 4.93%, 7.23%, 7,066, 8 meetings |

Signature shot: the domino path. A ticked range line grows from the Fed's roof across the continent to each place
in turn, and each new place is "struck": the reticle snaps and the reading lands.

## Beats

Every beat is keyed to the spoken phrase that introduces it (`K(say)` → `LF.at`), not to fixed seconds. Holds follow
the reading rule (labels ≥ chars ÷ 4.5 + 1.5 s, readings ≥ 2.3 s before the next screen). The camera never stops:
holds creep 2–5 %.

## Sound

The episode's mix is the pipeline's: Gemini voice plus one music bed (`music` in script.json) at 10 % under the voice,
master −14 LUFS. No separate foley track is mixed for long-form episodes, so the style's telemetry sound palette is
not used. This is a pipeline constraint, noted here deliberately.

## Subtitles and type

Thai: Mitr (OFL) for labels and the transcript strip. Readings in Mitr Bold at 110–130 px (the style's condensed
grotesk has no Thai), numbers tabular. Instruments: monospace system stack for digits only (ASCII). Nothing below 20 px.

## Maps (DIRECTOR §13)

No borders are drawn: imagery and hairlines only. Regional views of the US; no disputed areas in frame.
