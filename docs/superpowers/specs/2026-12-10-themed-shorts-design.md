# Themed Shorts (lemo-opuscar looks) — design

Agreed with the owner on 2026-12-10 (grilled section by section in Thai).

## Problem
Daily Shorts get very few views. The owner's diagnosis: viewers swipe away in the first 2–3 s (weak hook) and the
picture feels like still slides (little motion). Every day also looks the same.

## Decisions
- **Approach 1 of 3:** a fixed, reusable scene kit per style, so the daily pipeline stays fully automatic
  (no bespoke film per day, no daily owner approval).
- **No host character.** "น้องกราฟ" is switched off (files kept in `assets/character/` and `render/character.js`);
  the style's pictures fill the whole frame, narration voice only.
- **Three lemo-opuscar styles, chosen by the story `pattern`:**

  | `pattern` | style (lemo folder) | theme file |
  |---|---|---|
  | `mystery` | Halftone Dossier (`halftone-dossier`) | `render/themes/dossier.js` |
  | `twist` | Pop Art (`pop-art`) | `render/themes/popart.js` |
  | `domino` | Broadcast News Package (`news-package`) | `render/themes/newsdesk.js` |
  | none (weekend / recap) | Broadcast News Package | `render/themes/newsdesk.js` |

- Unchanged: 60–90 s length, Gemini voice, `script.json` scene types and fields, data checks in the validator,
  daily automatic upload.

## What the viewer sees
### Hook (first 3 s)
- **Frame 0 is already full:** logo, the huge change number (e.g. ▼12%) and the headline are on screen at t = 0.
  No fade from an empty frame (YouTube shows the first frame while people scroll).
- **One "hit" within 1.5 s**, per style: dossier = a CONFIDENTIAL-type stamp slams onto the file; pop art = the
  number punches in and bursts into Ben-Day dots; newsdesk = a split-flap price board flips and lands on today's price.
- **First narration sentence ≤ 25 characters**, a question or a contrast ("ข่าวดีแท้ๆ ทำไมหุ้นร่วง 12%?").
  Added to `automation/ROUTINE.md` and checked by `pipeline/validate_script.py`.

### Motion everywhere
- Every scene has a continuous camera move (slow push, drift or pan).
- Elements enter one by one, spread across the scene's narration time.
- Nothing on screen stays still for more than 1.5 s.

### Subtitles
- Large, centred in the lower part of the frame, readable with sound off.
- One keyword per chunk highlighted in the style's accent colour (the number if the chunk has one, otherwise the
  longest word).

## How it works
```
script.json → make_video.py (voice, timing) → pick theme from config + pattern
→ render.js draws every frame with the theme → voice + music mix → upload
```
- **Themes** (`render/themes/<name>.js`): each implements the same scene types as today's `render/engine.js`
  (`hook`, `business`, `news`, `stats`, `bars`, `list`, `chain`, `outro`) plus its own subtitle look, through one
  interface: `build(show)` and `render(t)`. Each follows its lemo `STYLE.md` (palette, texture, motion grammar),
  written fresh in this repo: no clone of the lemo library at render time, so no new point of failure in the daily run.
- **Theme choice** (`pipeline/make_video.py`): read `config.json` → `"look"`. `"themed"` → theme from `pattern`
  (table above); `"classic"` → today's `render/engine.js` with the host. The chosen theme is written into the show
  JSON that `render.js` loads.
- **Music:** each theme lists which tracks from `assets/music/` fit it (no new tracks).
- **Fallback chain:** if the chosen theme throws while building or rendering, retry the render with `newsdesk`;
  if that fails too, render with `classic`. Each fallback prints a `::warning::`. A day never ends without a video
  because of a theme bug.
- **Switch:** `config.json` `{"look": "themed"}`; set `"classic"` to go back with a one-word change.

## Launch: three new Shorts, not remakes
The test videos are **three new stories**, one per style (mystery, twist, domino), so they can also be uploaded as
extra content:
- Real data from the normal data workflow, the writer's research and sources rules, and the validator, exactly as a
  daily episode.
- Stories must not repeat the stocks of the last 7 days' episodes.
- They are rendered **without upload** (manual workflow run with `upload=false`, or locally); the owner watches
  the videos and the first-frame stills. Only after the owner approves each one is it uploaded (and the owner
  decides when).

## Testing
- Every past episode's `script.json` (all scene types) builds and renders with each theme without errors
  (frame stills at a few times per scene).
- Frame 0 of every theme is not blank (pixel check against the background colour).
- Fallback: a deliberately broken theme falls back to `newsdesk`, then to `classic`.
- Validator: hook first sentence > 25 characters fails.
- Render time on GitHub Actions ≤ 15 min per video (today ~2–3 min).

## Rollout
1. Build on the work branch; `config.json` ships with `"look": "themed"`.
2. Three new launch Shorts rendered (not uploaded); owner reviews; fixes until approved.
3. Pull request; owner merges; the next daily video uses the new look.
4. Launch Shorts uploaded when the owner says so.
