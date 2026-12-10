# Themed Shorts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Daily Shorts render in one of three lemo-opuscar looks (dossier / pop art / newsdesk) picked from the story
`pattern`, with a full first frame, a hit within 1.5 s, constant motion, big keyword subtitles, no host, and a
fallback chain so a day never ends without a video.

**Architecture:** `make_video.py` picks a theme (`pipeline/look.py`) and writes it into `show.json`. `render.js` loads
`render/themed.html` (shared runtime `render/themes/common.js` + three theme files) instead of `template.html` unless
the theme is `classic`. Each theme registers `THEMES[name] = {fonts, build(show), render(t)}` and draws with DOM/SVG/
canvas following its lemo `STYLE.md`. A render failure retries with `newsdesk`, then `classic`.

**Tech Stack:** Python 3.12 (pipeline, unittest), Node 20 + Playwright Chromium (frame render), ffmpeg.

## Global Constraints
- Spec: `docs/superpowers/specs/2026-12-10-themed-shorts-design.md`.
- Frame 1080×1920, 30 fps; content safe zone x 60–1020, y 250–1300 (YouTube UI covers the top ~200 px, the right
  ~120 px from y 1100 and the bottom ~380 px); subtitles y 1330–1530.
- Pattern → theme: `mystery`→`dossier`, `twist`→`popart`, `domino`→`newsdesk`, other/none→`newsdesk`.
  `config.json` `{"look": "themed"}`; `"classic"` = old engine with the host.
- `script.json` contract unchanged (scene types `hook business news stats bars list chain outro`).
- Hook rule: the hook scene's first phrase (text before the first space, `?` or `!`) has ≤ 25 visible characters
  (Thai combining marks, Unicode category Mn, are not counted).
- Nothing on screen stays still > 1.5 s; frame 0 not blank; disclaimer "ไม่ใช่คำแนะนำการลงทุน · ข้อมูลเพื่อการศึกษาเท่านั้น"
  in the last 8 s (as today).
- Fonts: only files in `assets/fonts/` (OFL). No network at render time; no lemo library at render time.
- Render time on GitHub Actions ≤ 15 min per video.

---

### Task 1: Theme choice + music per theme (`pipeline/look.py`, `config.json`)
**Files:** Create `pipeline/look.py`, `config.json`, `pipeline/test_look.py`. Modify `pipeline/common.py` (`pick_music`).
**Interfaces — Produces:** `look.pick_theme(script: dict, config: dict) -> str` (one of `dossier popart newsdesk classic`);
`look.fallbacks(theme: str) -> list[str]` (`dossier`→`[dossier, newsdesk, classic]`, `newsdesk`→`[newsdesk, classic]`,
`classic`→`[classic]`); `look.read_config() -> dict` (missing file → `{"look": "themed"}`);
`common.pick_music(script, folder=None, theme=None)` picks from `THEME_MUSIC[theme]` when those files exist.
- [ ] Write `test_look.py` (unittest): mapping for each pattern, missing pattern → newsdesk, `look: classic` → classic,
  fallback lists, pick_music with theme returns a track from that theme's list. Run `python3 -m unittest pipeline/test_look.py` → FAIL.
- [ ] Implement; run → PASS. Commit.

### Task 2: Hook rule in the validator
**Files:** Modify `pipeline/validate_script.py`; Test `pipeline/test_look.py` (add `HookRuleTest`).
**Produces:** `validate_script.hook_first_phrase_len(narration: str) -> int`; validation error
`hook: first phrase "<x>" is N characters (max 25) ...` when > 25.
- [ ] Test: "ข่าวดีแท้ๆ ทำไมหุ้นร่วง" → 9; a 40-char phrase fails validation. FAIL → implement → PASS. Commit.

### Task 3: Shared runtime + render.js switch
**Files:** Create `render/themed.html`, `render/themes/common.js`. Modify `render/render.js`.
**Produces (window.TK):** `rng(seed)`, `clamp`, `ease`, `back`, `esc`, `fmtPct`, `W`, `H`;
`TK.scenes` (timing list), `TK.sceneIndex(t)`, `TK.local(t, i)` (seconds since scene i start);
`TK.node(parent, {x,y,w,h,cls,style,html,scene,at,anim,dur,idle})` → element record animated by `TK.animate(t)`;
animations `none pop rise drop slideL slideR slam flip print`, all reaching rest at `at+dur`; `at` may be < 0 so an
element is already at rest on frame 0; `idle` = small continuous drift so nothing is ever frozen;
`TK.fit(el, min)`; `TK.logo(ticker)` → `{src, bg}`; `TK.sub(t)` → `{text, key}` with `key` = the chunk's number token
(digits/%/$) or else its longest word; `TK.disclaimer(t)` → opacity; `window.build/render` dispatch to
`THEMES[SHOW.theme]`. `render.js`: template = `themed.html` unless `show.theme` is missing or `classic`; fonts to
wait for = `THEMES[theme].fonts` (fallback: Mitr/Itim).
- [ ] Smoke test with a stub theme rendering `episodes/_sample` stills (`FRAMES_ONLY=0,2`). Commit.

### Task 4: `newsdesk` theme (Broadcast News Package)
**Files:** Create `render/themes/newsdesk.js`.
Look: ink `#121417` ground with a faint grid and moving light fins; lemon accent `#F2CF1D`, gold `#D4B064`, paper
`#F4F1E8`, alarm `#FE6B3D` (only for drops ≥ 5 %). Kanit Black/Bold, IBM Plex Mono for datelines.
Package: channel bug "หุ้นอเมริกา" top-right (brand parallelogram), eyebrow dateline per scene (mono: `SOURCE · DATE`),
**strap = subtitle carrier** (paper strap with lemon tab = scene category: ข่าว / ตัวเลข / ธุรกิจ / ลูกโซ่ / สรุป;
words flip up per subtitle chunk, keyword in a lemon block). Transitions: vertical band wipe (accent + ink + gold
edge, 0.3 s). Scenes: hook = split-flap board (ticker tiles + change % tiles flipping from scrambled to final by 1.0 s;
logo plate + headline visible on frame 0; hit = board lands + ring + shake at 1.0 s); stats = cards with ink
bodies and accent top edge, values roll; bars = bars grow from zero line, last bar accent; news = document card +
source eyebrow + stamp (one); list = rundown rows flipping in, numbered accent blocks; business = spec card with icon
tiles; chain = map-like node board, arrows draw, nodes flip in; outro = brand plate end card + CTA.
- [ ] Implement; render stills at 0, 0.7, 1.5 and mid-scene for every scene of `episodes/2026-12-05` (domino) and
  `episodes/2026-12-06` (list/weekend). Inspect. Commit.

### Task 5: `dossier` theme (Halftone Dossier)
**Files:** Create `render/themes/dossier.js`.
Look: cream paper `#F3E9D2` with mottling, vignette and fold (one canvas built once), dust specks reseeded every
2 frames; navy ink `#1F2A44`, cobalt overprint `#2F5DA8`, highlight yellow `#F2C230`, stamp red `#D8342C`;
halftone dot fields (canvas, step ≥ 18 px, 2 layers at different angles, multiply). Trirong ExtraBold headlines
with +8/+8 misregistration shadow; Mitr Bold numerals; IBM Plex Mono HUD (case number `CASE #<date>`, REC dot).
Subtitle = dark-ink caption pill with cobalt offset shadow, keyword in yellow. Transitions: dot wipe (0.44 s).
Hook: file folder with logo mugshot + height chart + giant halftone-filled % on frame 0; hit = stamp
"คดีปริศนา" slams at 0.8 s with shake + 0.5 flash. Others: exhibits numbered (giant halftone numeral behind),
evidence board with string for `chain`, per-character pop for headlines.
- [ ] Implement; stills for `episodes/2026-12-08` and `2026-12-09` (mystery). Inspect. Commit.

### Task 6: `popart` theme (Pop Art)
**Files:** Create `render/themes/popart.js`.
Look: paper `#F8F2E2`, red `#E4232B`, yellow `#FFD21F`, blue `#1E62B0`, key `#141414`; Ben-Day dots in page
space (dot screen canvas at 45°, moves with the camera); misregistered plate offsets on fills; Kanit Black
headlines with key outline + offset shadow in another plate. One ground colour per scene poster; never a colour on
itself. Labels = paper slips with black frame + plate-coloured offset block, top-left; subtitle = paper slip bottom
centre, keyword on a yellow block. Transitions: card flip (scaleX through 0) or stamp. Hook: giant % number print
filling a third of the height on frame 0; hit at 0.5 s = plates slam into register + dot burst ring + 1.1→1 stamp.
Stats/list as walls of repeated prints (one tile in a different colourway = the key item).
- [ ] Implement; stills for `episodes/2026-12-07` (twist) and `2026-12-01`. Inspect. Commit.

### Task 7: Wire into `make_video.py` with fallback
**Files:** Modify `pipeline/make_video.py`, `pipeline/test_look.py`.
**Produces:** `make_video.render_with_fallback(show: dict, work: Path, themes: list[str]) -> str` (theme used);
prints `::warning::theme X failed (...) - falling back to Y`. Music: `pick_music(script, theme=used)`. Mouth levels
only computed for `classic`.
- [ ] Test: monkeypatched runner failing for `dossier` returns `newsdesk`; failing for all but classic returns
  classic. FAIL → implement → PASS. Commit.

### Task 8: Automatic checks over all past episodes
**Files:** Create `render/check_themes.js` (Node).
For each theme × each `episodes/2026-*/script.json` (+ `_sample`): build silent show (timing from text length),
open the page, call `build()`, `render(t)` at 0 and every scene midpoint, fail on any page error; frame 0 must have
≥ 3 % of pixels differing from the theme background; report time per frame.
- [ ] Run; fix every failure; commit.

### Task 9: Writer docs + project notes
**Files:** Modify `automation/ROUTINE.md` (hook rule, the look per pattern, no host), `CLAUDE.md` (themes line).
- [ ] Commit.

### Task 10: Three launch Shorts (new stories, not uploaded)
- [ ] Fetch fresh data (workflow 1 / `fetch_data.py`), pick 3 stocks not covered in the last 7 days, one story per
  pattern, research + sources as in `ROUTINE.md`, validator passes.
- [ ] Put them in `episodes/<date>-launch-<pattern>/` (not a daily folder, so pushing does not auto-upload only if
  the workflow trigger is avoided: push with commit message containing `[skip ci]`), render with the real voice via
  workflow 2 manual run `upload=false` (or locally `--silent` if no key), send stills + videos to the owner.
- [ ] Owner approves → PR → owner merges → owner says when to upload each launch Short.
