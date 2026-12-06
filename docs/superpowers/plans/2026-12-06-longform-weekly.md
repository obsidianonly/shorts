# Weekly Long-form Deep Dives — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a separate pipeline that turns a researched Thai script into a ~10-minute 16:9 video (fixed channel frame with น้องกราฟ + a lemo-opuscar-styled body), rendered and uploaded privately by GitHub Actions, and produce the pilot episode "the US big-tech web".

**Architecture:** Everything lives in `longform/`. A Claude session writes `script.json` + `data.json` (facts with sources); GitHub workflow **L1** makes the Gemini voice per segment and commits `voice/` + `timings.json`; Claude writes the body film in `film/` to those timings and shows a preview sheet; when the owner approves, Claude commits `approved.json`, which triggers workflow **L2** to render every segment with the lemo library's renderer (`core/render/video.mjs`), concatenate, mix, master (`core/render/mux.sh`) and upload as private. Shorts files are imported, never changed.

**Tech Stack:** Python 3.12 (stdlib + `requests`, `google-api-python-client`), Node 20 + Playwright (via the lemo library), ffmpeg 7 (static build in CI), pytest, GitHub Actions, Claude scheduled tasks.

**Spec:** `docs/superpowers/specs/2026-12-06-longform-weekly-design.md`

## Global Constraints
- Final video length **8–12 min** (480–720 s); target ~10 min. Samples (`"is_sample": true`) are exempt.
- **16:9, 1920×1080, 24 fps.** Thai narration + burned-in Thai subtitles.
- **5–6 chapters** per episode; each chapter has an `intro` (host lines spoken in the interlude) and body `lines`.
- Voice: Gemini TTS via `pipeline/make_video.py` `tts()` (`GEMINI_API_KEY`, `GEMINI_VOICE`, `GEMINI_TTS_MODELS`); ~12 Thai chars/s.
- Every number on screen or in narration must trace to a fact in `data.json` with `source.url` and `source.date`.
- Upload **private**, category `25`, `defaultLanguage`/`defaultAudioLanguage` `th`, **no `#shorts`**, disclaimer "ไม่ใช่คำแนะนำการลงทุน".
- L2 refuses to upload if length is outside 480–720 s, audio/video durations differ by > 1 s, or a segment is missing.
- The finished MP4 is never committed (100 MB limit): Actions artifact only.
- Do not modify `pipeline/`, `render/`, `automation/` or existing workflows. `automation/ROUTINE.md` keeps "do not use lemo-opuscar".
- Lemo library pinned to commit `439b98af08b04400f8fd8a8dd19cd773c0c96532`; location from `LEMO_LIB` (default `~/lemo-opuscar`).
- Lemo rules for user films: no LemoLab credit/watermark; `STYLE.md` invariants kept; treatment before reading the demo; pages load library files by absolute URL (`/core/lib.js`); prefer 2D-canvas styles (CI has no GPU; WebGL needs `LEMO_ANGLE=swiftshader`, slow).
- Commit messages end with the session attribution lines; push only to the session's work branch.

## File Structure
```
longform/
  README.md                    overview of the flow and file formats (Task 6)
  WEEKLY.md                    instructions for the Sunday scheduled session (Task 6)
  tools/
    lf_common.py               paths, constants, segments(script), shared helpers (Task 1)
    validate_long.py           script/data checks + ที่มา.md writer (Task 1)
    voice_long.py              Gemini voice per segment -> voice/*.m4a + voice/timings.json (Task 2)
    render_long.py             render frame + body segments, concat, mix, master, checks (Task 4)
    upload_long.py             YouTube upload (Task 5)
  tests/
    test_validate_long.py      (Task 1)
    test_voice_long.py         (Task 2)
    test_render_long.py        (Task 4)
    test_upload_long.py        (Task 5)
  frame/
    index.html  frame.js       16:9 opening / interlude / closing page, lemo page contract (Task 3)
    subs.js                    Thai subtitle layer shared by frame and body pages (Task 3)
  episodes/
    _sample/                   tiny end-to-end fixture: script.json, data.json, film/index.html (Task 4)
    2026-12-06-tech-web/       the pilot (Tasks 7–9)
.github/workflows/
  long-voice.yml               "L1 - Long voice" (Task 2)
  long-render.yml              "L2 - Long render & upload" (Task 5)
```

### Formats (all tasks rely on these)

`data.json`
```json
{
  "asof": "2026-12-06",
  "companies": {"NVDA": {"name": "Nvidia", "tier": "midstream", "role": "ออกแบบชิป AI"}},
  "facts": {
    "nvda_dc_rev": {"text": "รายได้ Data Center ของ Nvidia ปีงบ 2026", "numbers": ["115.2", "88%"],
                     "source": {"name": "Nvidia 10-K FY2026", "url": "https://...", "date": "2026-02-26"}}
  }
}
```
`script.json`
```json
{
  "date": "2026-12-06", "is_sample": false, "style": "<lemo slug>",
  "show_title": "ใยแมงมุมหุ้นเทคอเมริกา", "title": "<= 100 chars", "description": "...", "tags": ["หุ้นอเมริกา"],
  "opening": {"lines": ["..."], "facts": []},
  "chapters": [{"title": "ต้นน้ำ: ใครผลิตชิป", "intro": ["..."], "lines": ["..."], "facts": ["nvda_dc_rev"]}],
  "closing": {"lines": ["..."], "facts": []}
}
```
`voice/timings.json` (written by L1; times are seconds from the start of each segment's voice)
```json
{"silent": false, "lead": 0.25, "tail": 0.7,
 "segments": [{"id": "opening", "kind": "frame", "n": 0, "title": "", "voice": "opening.m4a", "hash": "…",
               "dur": 21.4, "total": 22.35, "subs": [{"start": 0.0, "end": 2.1, "text": "..."}]}]}
```
Segment ids, in order: `opening`, then per chapter i (1-based) `interlude{i}` (kind `frame`) and `ch{i}` (kind `body`), then `closing`.

**Body film contract** (`film/index.html`, written per episode): lemo page contract (`window.READY`, `window.render(t)`, `window.DUR`, optional `window.TEXTS`), reads chapter number from `new URLSearchParams(location.search).get('ch')`, loads `lf/timings.json` (render_long copies it in, subtitle times already shifted by `lead`), sets `DUR` to that chapter's `total`, draws subtitles with `LF.drawSubs` from `lf/subs.js`, Thai fonts from `lf/fonts/` (`Mitr-Medium.ttf`, `Mitr-Bold.ttf`, `Itim-Regular.ttf`).

---

### Task 1: Shared helpers + validator

**Files:**
- Create: `longform/tools/lf_common.py`, `longform/tools/validate_long.py`, `longform/tests/test_validate_long.py`

**Interfaces:**
- Produces: `lf_common.ROOT`, `LONG`, `LEAD` (0.25), `TAIL` (0.7), `CPS` (12.0), `segments(script) -> list[dict]` (keys `id`, `kind`, `n`, `title`, `lines`, `facts`), `read_json`, `write_json`, `env`.
- Produces: `validate_long.check(script: dict, data: dict) -> list[str]` (errors; empty = OK), `validate_long.numbers_in(text) -> list[str]`, `validate_long.sources_md(script, data) -> str`. CLI: `python longform/tools/validate_long.py <episode_dir>` (exit 1 on errors; writes `ที่มา.md` on success).

- [ ] **Step 1: Write the failing tests** — `longform/tests/test_validate_long.py`

```python
import copy
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from validate_long import check, numbers_in, sources_md  # noqa: E402
from lf_common import segments  # noqa: E402

LINE = "บริษัทนี้ขายชิปให้ศูนย์ข้อมูลทั่วโลกและเป็นหัวใจของยุค AI ที่ทุกคนพูดถึงกันอยู่ตอนนี้"  # 79 chars


def data():
    return {"asof": "2026-12-06", "companies": {},
            "facts": {"f1": {"text": "x", "numbers": ["115.2", "88%"],
                             "source": {"name": "10-K", "url": "https://example.com", "date": "2026-02-26"}}}}


def script(n_ch=5, lines_per_ch=13):
    ch = [{"title": f"บท {i}", "intro": ["มาดูกันต่อเลย"], "lines": [LINE] * lines_per_ch, "facts": ["f1"]}
          for i in range(n_ch)]
    return {"date": "2026-12-06", "style": "whiteboard", "show_title": "ทดสอบ", "title": "ทดสอบ",
            "description": "d", "tags": ["a"], "opening": {"lines": [LINE] * 3, "facts": []},
            "chapters": ch, "closing": {"lines": [LINE] * 3, "facts": []}}


def test_valid_script_passes():
    assert check(script(), data()) == []


def test_segments_order():
    ids = [s["id"] for s in segments(script(n_ch=2))]
    assert ids == ["opening", "interlude1", "ch1", "interlude2", "ch2", "closing"]


def test_chapter_count():
    assert any("chapters" in e for e in check(script(n_ch=4, lines_per_ch=17), data()))


def test_too_short():
    assert any("length" in e for e in check(script(lines_per_ch=4), data()))


def test_too_long():
    assert any("length" in e for e in check(script(n_ch=6, lines_per_ch=20), data()))


def test_unknown_fact():
    s = script(); s["chapters"][0]["facts"] = ["nope"]
    assert any("nope" in e for e in check(s, data()))


def test_fact_needs_source():
    d = data(); d["facts"]["f1"]["source"]["url"] = ""
    assert any("source" in e for e in check(script(), d))


def test_untraced_number():
    s = script(); s["chapters"][1]["lines"][0] = "รายได้โต 37% ในปีเดียว"
    errs = check(s, data())
    assert any("37%" in e for e in errs)


def test_traced_number_and_small_ints_and_years_ok():
    s = script(); s["chapters"][1]["lines"][0] = "ปี 2026 รายได้ 115.2 พันล้าน คิดเป็น 88% จาก 3 กลุ่ม"
    assert check(s, data()) == []


def test_number_formats():
    assert numbers_in("1,234.5 ล้าน กับ 88% และ $40") == ["1234.5", "88%", "40"]


def test_long_line():
    s = script(); s["chapters"][0]["lines"][0] = "ก" * 161
    assert any("too long" in e for e in check(s, data()))


def test_sample_relaxed():
    s = script(n_ch=1, lines_per_ch=2); s["is_sample"] = True
    assert check(s, data()) == []


def test_sources_md_lists_used_facts():
    md = sources_md(script(), data())
    assert "https://example.com" in md and "2026-02-26" in md
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /home/user/shorts && python3 -m pytest longform/tests/test_validate_long.py -q`
Expected: FAIL with `ModuleNotFoundError: No module named 'validate_long'`

- [ ] **Step 3: Write `longform/tools/lf_common.py`**

```python
"""Shared paths and helpers for the long-form pipeline. Imports the Shorts helpers read-only."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LONG = ROOT / "longform"
sys.path.insert(0, str(ROOT / "pipeline"))
from common import env, read_json, write_json  # noqa: E402,F401

LEAD = 0.25   # same as pipeline/make_video.py: voice starts slightly after the first frame
TAIL = 0.7    # silence kept after the voice in every segment
CPS = 12.0    # Thai narration speed measured on the Shorts (chars per second)


def segments(script):
    """Ordered segments: opening, (interlude_i, ch_i) per chapter, closing."""
    out = [{"id": "opening", "kind": "frame", "n": 0, "title": script.get("show_title", ""),
            "lines": script["opening"]["lines"], "facts": script["opening"].get("facts", [])}]
    for i, ch in enumerate(script["chapters"], 1):
        out.append({"id": f"interlude{i}", "kind": "frame", "n": i, "title": ch["title"],
                    "lines": ch["intro"], "facts": ch.get("facts", [])})
        out.append({"id": f"ch{i}", "kind": "body", "n": i, "title": ch["title"],
                    "lines": ch["lines"], "facts": ch.get("facts", [])})
    out.append({"id": "closing", "kind": "frame", "n": 0, "title": "",
                "lines": script["closing"]["lines"], "facts": script["closing"].get("facts", [])})
    return out


def est_seconds(script):
    """Estimated final length: voice at CPS plus LEAD + TAIL per segment."""
    return sum(len("".join(s["lines"])) / CPS + LEAD + TAIL for s in segments(script))
```

- [ ] **Step 4: Write `longform/tools/validate_long.py`**

```python
"""Check a long-form episode before voice/render.

Usage: python longform/tools/validate_long.py longform/episodes/<dir>
Exit 1 with a list of problems, else writes <dir>/ที่มา.md and prints the estimated length.
"""
import re
import sys
from pathlib import Path

from lf_common import est_seconds, read_json, segments

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?%?")
REQUIRED = ["date", "style", "show_title", "title", "description", "tags", "opening", "chapters", "closing"]
MAX_LINE = 160


def numbers_in(text):
    return [n.replace(",", "") for n in NUM.findall(text)]


def _free(n):
    """Numbers allowed without a fact: years and small counts (บทที่ 3, 5 บริษัท)."""
    if n.endswith("%") or "." in n:
        return False
    v = int(n)
    return v <= 10 or 1900 <= v <= 2100


def check(script, data):
    errs = []
    for k in REQUIRED:
        if k not in script:
            errs.append(f"missing key: {k}")
    if errs:
        return errs
    sample = bool(script.get("is_sample"))
    if len(script["title"]) > 100:
        errs.append("title longer than 100 characters")
    n_ch = len(script["chapters"])
    if not (1 <= n_ch <= 6 if sample else 5 <= n_ch <= 6):
        errs.append(f"chapters: {n_ch} (need 5-6)")
    for i, ch in enumerate(script["chapters"], 1):
        for k in ("title", "intro", "lines"):
            if not ch.get(k):
                errs.append(f"chapter {i}: missing {k}")
    if errs:
        return errs
    secs = est_seconds(script)
    lo, hi = (5, 720) if sample else (480, 720)
    if not lo <= secs <= hi:
        errs.append(f"length: about {secs:.0f} s (need {lo}-{hi} s; ~12 chars/s)")
    facts = data.get("facts", {})
    for fid, f in facts.items():
        src = f.get("source", {})
        if not src.get("url") or not src.get("date"):
            errs.append(f"fact {fid}: source needs url and date")
    for seg in segments(script):
        allowed = set()
        for fid in seg["facts"]:
            if fid not in facts:
                errs.append(f"{seg['id']}: unknown fact '{fid}'")
            else:
                allowed |= {n.replace(",", "") for n in facts[fid].get("numbers", [])}
        for line in seg["lines"]:
            if len(line) > MAX_LINE:
                errs.append(f"{seg['id']}: line too long ({len(line)} > {MAX_LINE}): {line[:30]}…")
            for n in numbers_in(line):
                if n not in allowed and not _free(n):
                    errs.append(f"{seg['id']}: number {n} not in its facts: {line[:40]}…")
    return errs


def sources_md(script, data):
    used = []
    for seg in segments(script):
        for fid in seg["facts"]:
            if fid not in used:
                used.append(fid)
    out = [f"# ที่มาของข้อมูล: {script['show_title']}", "", f"ข้อมูล ณ {data.get('asof', '')}", ""]
    for fid in used:
        f = data["facts"][fid]
        s = f["source"]
        out.append(f"- **{f.get('text', fid)}** ({', '.join(f.get('numbers', []))}) — "
                   f"{s.get('name', '')}, {s['date']}: {s['url']}")
    return "\n".join(out) + "\n"


def main():
    ep = Path(sys.argv[1])
    script, data = read_json(ep / "script.json"), read_json(ep / "data.json")
    errs = check(script, data)
    if errs:
        print("PROBLEMS:\n- " + "\n- ".join(errs))
        sys.exit(1)
    (ep / "ที่มา.md").write_text(sources_md(script, data), encoding="utf-8")
    print(f"OK: {len(script['chapters'])} chapters, about {est_seconds(script) / 60:.1f} min")


if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd /home/user/shorts && python3 -m pytest longform/tests/test_validate_long.py -q`
Expected: `13 passed`. (Length math: 5 ch × 13 lines × 79 chars ≈ 5,135 + frame lines ≈ 520 s → passes; 4 lines/ch ≈ 160 s → too short; 6 × 20 ≈ 820 s → too long.) If a length test lands on the wrong side, adjust `lines_per_ch` in the test, not the bounds.

- [ ] **Step 6: Commit**

```bash
git add longform/tools/lf_common.py longform/tools/validate_long.py longform/tests/test_validate_long.py
git commit -m "longform: shared helpers and script validator"
```

---

### Task 2: Voice per segment + workflow L1

**Files:**
- Create: `longform/tools/voice_long.py`, `longform/tests/test_voice_long.py`, `.github/workflows/long-voice.yml`

**Interfaces:**
- Consumes: `lf_common.segments`, `LEAD`, `TAIL`, `CPS`; from `pipeline/make_video.py`: `tts(text, out_wav)`, `duration(path)`, `silences(path)`, `chunk_phrases(text, maxlen)`.
- Produces: `voice_long.line_subs(lines, dur, sil) -> list[{start,end,text}]`, `voice_long.seg_hash(seg) -> str`; files `voice/<id>.m4a`, `voice/timings.json` (format above). CLI: `python longform/tools/voice_long.py <episode_dir> [--silent]`.

- [ ] **Step 1: Write the failing tests** — `longform/tests/test_voice_long.py`

```python
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from voice_long import line_subs, seg_hash  # noqa: E402


def test_subs_cover_whole_voice_in_order():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [])
    assert subs[0]["start"] == 0.0 and abs(subs[-1]["end"] - 9.0) < 1e-6
    assert all(a["end"] <= b["start"] + 1e-6 for a, b in zip(subs, subs[1:]))


def test_line_boundary_snaps_to_nearby_pause():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [3.4])  # proportional boundary = 3.0
    first_line_end = max(s["end"] for s in subs if s["text"].startswith("ก"))
    assert abs(first_line_end - 3.4) < 1e-6


def test_far_pause_ignored():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [6.5])
    first_line_end = max(s["end"] for s in subs if s["text"].startswith("ก"))
    assert abs(first_line_end - 3.0) < 1e-6


def test_long_line_is_chunked():
    words = " ".join(["คำทดสอบ"] * 20)
    assert len(line_subs([words], 10.0, [])) > 1


def test_hash_changes_with_text():
    a = {"id": "ch1", "lines": ["x"]}
    b = {"id": "ch1", "lines": ["y"]}
    assert seg_hash(a) != seg_hash(b) and seg_hash(a) == seg_hash(dict(a))
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 -m pytest longform/tests/test_voice_long.py -q`
Expected: FAIL with `ModuleNotFoundError: No module named 'voice_long'`

- [ ] **Step 3: Write `longform/tools/voice_long.py`**

```python
"""Make the Thai voice for every segment of a long-form episode.

Usage: python longform/tools/voice_long.py longform/episodes/<dir> [--silent]
Writes <dir>/voice/<segment>.m4a and <dir>/voice/timings.json. Segments whose text did not change keep their
existing voice (hash check), so a re-run after a small script edit only re-records what changed.
Env: GEMINI_API_KEY, GEMINI_VOICE, GEMINI_TTS_MODELS (see pipeline/make_video.py).
"""
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from lf_common import CPS, LEAD, TAIL, read_json, segments, write_json
from make_video import chunk_phrases, duration, silences, tts

SNAP = 1.2   # a detected pause within this many seconds of the estimated line end becomes the boundary


def seg_hash(seg):
    return hashlib.sha1(json.dumps([seg["id"], seg["lines"]], ensure_ascii=False).encode()).hexdigest()[:12]


def line_subs(lines, dur, sil):
    lens = [max(1, len(x)) for x in lines]
    tot, acc, bounds = sum(lens), 0, []
    for L in lens[:-1]:
        acc += L
        est = dur * acc / tot
        near = min(sil, key=lambda x: abs(x - est)) if sil else None
        ok = near is not None and abs(near - est) < SNAP and (not bounds or near > bounds[-1] + 0.5)
        bounds.append(near if ok else est)
    edges = [0.0] + bounds + [dur]
    subs = []
    for i, line in enumerate(lines):
        a, b = edges[i], edges[i + 1]
        parts = chunk_phrases(line, maxlen=48)
        w = [len(p) for p in parts]
        t = a
        for p, L in zip(parts, w):
            d = (b - a) * L / sum(w)
            subs.append({"start": round(t, 3), "end": round(t + d, 3), "text": p})
            t += d
    subs[-1]["end"] = round(dur, 3)
    return subs


def run(cmd):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True)


def main():
    ep = Path(sys.argv[1]).resolve()
    silent = "--silent" in sys.argv
    script = read_json(ep / "script.json")
    vdir = ep / "voice"
    vdir.mkdir(exist_ok=True)
    old = {}
    if (vdir / "timings.json").exists():
        prev = read_json(vdir / "timings.json")
        if prev.get("silent") == silent:
            old = {s["id"]: s for s in prev["segments"]}
    out = []
    for seg in segments(script):
        h = seg_hash(seg)
        m4a = vdir / f"{seg['id']}.m4a"
        if seg["id"] in old and old[seg["id"]]["hash"] == h and m4a.exists():
            print("keep", seg["id"])
            out.append(old[seg["id"]])
            continue
        text = "\n\n".join(seg["lines"])
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "v.wav"
            if silent:
                est = len("".join(seg["lines"])) / CPS
                run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", f"{est:.2f}", str(wav)])
                sil = []
            else:
                tts(text, wav)
                sil = silences(wav)
            dur = duration(wav)
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-c:a", "aac", "-b:a", "96k", str(m4a)])
        out.append({"id": seg["id"], "kind": seg["kind"], "n": seg["n"], "title": seg["title"],
                    "voice": m4a.name, "hash": h, "dur": round(dur, 3),
                    "total": round(LEAD + dur + TAIL, 3), "subs": line_subs(seg["lines"], dur, sil)})
        print(f"{seg['id']}: {dur:.1f} s")
    write_json(vdir / "timings.json", {"silent": silent, "lead": LEAD, "tail": TAIL, "segments": out})
    total = sum(s["total"] for s in out)
    print(f"voice done: {len(out)} segments, {total / 60:.1f} min")


if __name__ == "__main__":
    main()
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 -m pytest longform/tests/test_voice_long.py -q`
Expected: `5 passed`

- [ ] **Step 5: Write `.github/workflows/long-voice.yml`**

```yaml
name: L1 - Long voice
# Starts when Claude pushes longform/episodes/<dir>/script.json, or manually.
on:
  push:
    paths:
      - "longform/episodes/**/script.json"
  workflow_dispatch:
    inputs:
      episode:
        description: "Folder in longform/episodes/ (e.g. 2026-12-06-tech-web, or _sample)"
        required: true
        default: "_sample"
permissions:
  contents: write
concurrency:
  group: long-voice-${{ github.ref }}
  cancel-in-progress: false
jobs:
  voice:
    runs-on: ubuntu-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Which episode?
        id: ep
        run: |
          if [ "${{ github.event_name }}" = "workflow_dispatch" ]; then
            echo "dir=longform/episodes/${{ inputs.episode }}" >> "$GITHUB_OUTPUT"; exit 0
          fi
          f=$(git diff --name-only "${{ github.event.before }}" "${{ github.sha }}" -- 'longform/episodes/*/script.json' 2>/dev/null | tail -1)
          [ -z "$f" ] && f=$(git show --name-only --pretty= HEAD -- 'longform/episodes/*/script.json' | tail -1)
          if [ -z "$f" ]; then echo "no new script"; echo "dir=" >> "$GITHUB_OUTPUT"; exit 0; fi
          echo "dir=$(dirname "$f")" >> "$GITHUB_OUTPUT"
      - if: steps.ep.outputs.dir != ''
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - if: steps.ep.outputs.dir != ''
        name: Install tools
        run: |
          pip install -r requirements.txt
          sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg
      - if: steps.ep.outputs.dir != ''
        name: Check script
        run: python longform/tools/validate_long.py "${{ steps.ep.outputs.dir }}"
      - if: steps.ep.outputs.dir != ''
        name: Make voice
        env:
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
        run: |
          if [ -z "$GEMINI_API_KEY" ]; then python longform/tools/voice_long.py "${{ steps.ep.outputs.dir }}" --silent
          else python longform/tools/voice_long.py "${{ steps.ep.outputs.dir }}"; fi
      - if: steps.ep.outputs.dir != ''
        name: Save voice on this branch
        run: |
          D="${{ steps.ep.outputs.dir }}"
          git config user.name "shorts-bot"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add "$D/voice" "$D/ที่มา.md"
          git diff --cached --quiet && { echo "voice unchanged"; exit 0; }
          git commit -m "voice: $D [skip ci]"
          for i in 1 2 3; do git pull -q --rebase origin "${{ github.ref_name }}" && git push origin "HEAD:${{ github.ref_name }}" && break; sleep 5; done
```

- [ ] **Step 6: Lint the workflow and smoke-test the voice tool silently**

Run:
```bash
python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/long-voice.yml')); print('yaml ok')"
```
Expected: `yaml ok`. (The silent run of `voice_long.py` is exercised in Task 4 on `_sample`.)

- [ ] **Step 7: Commit**

```bash
git add longform/tools/voice_long.py longform/tests/test_voice_long.py .github/workflows/long-voice.yml
git commit -m "longform: voice per segment and L1 workflow"
```

---

### Task 3: Channel frame page + subtitle layer

**Files:**
- Create: `longform/frame/index.html`, `longform/frame/frame.js`, `longform/frame/subs.js`

**Interfaces:**
- Consumes (at render time, files placed beside `index.html` by Task 4): `seg.json` = `{id, kind, n, title, show_title, total, subs:[{start,end,text}] (already shifted by lead), mouth:[0..3 per frame at 24 fps], fps: 24}`, `character.js` (copy of `render/character.js`), `fonts/*.ttf`.
- Produces: page contract `window.READY`, `window.DUR`, `window.render(t)`, `window.TEXTS(t)`; `subs.js` exposes `window.LF.mountSubs(parent) -> HTMLElement` and `window.LF.drawSubs(el, subs, t)`.

- [ ] **Step 1: Write `longform/frame/subs.js`**

```js
// Thai subtitle layer shared by the frame page and every episode's body film.
// LF.mountSubs(parent) -> element; LF.drawSubs(el, subs, t): show the cue active at t (or nothing).
(function () {
  const LF = (window.LF = window.LF || {});
  LF.mountSubs = function (parent) {
    const el = document.createElement('div');
    el.className = 'lf-subs';
    el.style.cssText = 'position:absolute;left:50%;bottom:54px;transform:translateX(-50%);max-width:1500px;' +
      'padding:10px 30px;border-radius:14px;background:rgba(20,18,16,.78);color:#fffdf7;' +
      "font:500 46px/1.35 'Mitr',sans-serif;text-align:center;z-index:100;display:none;white-space:nowrap";
    parent.appendChild(el);
    return el;
  };
  LF.drawSubs = function (el, subs, t) {
    const s = subs.find(c => t >= c.start && t < c.end);
    if (!s) { el.style.display = 'none'; return; }
    if (el.textContent !== s.text) el.textContent = s.text;
    el.style.display = 'block';
  };
})();
```

- [ ] **Step 2: Write `longform/frame/index.html`**

```html
<!doctype html>
<html lang="th"><head><meta charset="utf-8">
<style>
  @font-face{font-family:'Mitr';font-weight:500;src:url('fonts/Mitr-Medium.ttf')}
  @font-face{font-family:'Mitr';font-weight:700;src:url('fonts/Mitr-Bold.ttf')}
  @font-face{font-family:'Itim';src:url('fonts/Itim-Regular.ttf')}
  :root{--cream:#f3ead8;--red:#d62828;--ink:#1d1a17;--green:#2a9d55;--white:#fffdf7;--muted:#5b524a}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1920px;height:1080px;overflow:hidden;background:var(--cream)}
  #stage{position:relative;width:1920px;height:1080px;overflow:hidden;background:var(--cream)}
  .tex{position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply;pointer-events:none}
  #band{position:absolute;left:0;right:0;top:0;height:18px;background:var(--red)}
  #host{position:absolute;left:70px;bottom:-40px;width:640px;height:872px}
  #card{position:absolute;left:800px;top:250px;width:1020px}
  #kicker{font:500 44px 'Mitr';color:var(--red)}
  #head{font:700 104px/1.12 'Mitr';color:var(--ink);margin-top:14px}
  #sub{font:400 50px/1.3 'Itim';color:var(--muted);margin-top:22px}
</style></head>
<body>
<div id="stage">
  <svg class="tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .3  0 0 0 .5 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
  <div id="band"></div>
  <div id="host"></div>
  <div id="card"><div id="kicker"></div><div id="head"></div><div id="sub"></div></div>
</div>
<script src="character.js"></script>
<script src="subs.js"></script>
<script src="frame.js"></script>
</body></html>
```

- [ ] **Step 3: Write `longform/frame/frame.js`**

```js
// Opening / interlude / closing for the long-form videos (lemo page contract: READY, DUR, render(t), TEXTS).
(async function () {
  const SEG = await (await fetch('seg.json')).json();
  const $ = id => document.getElementById(id);
  const words = {
    opening: { kicker: 'หุ้นอเมริกา · เจาะลึก', head: SEG.show_title, sub: '', mood: 'happy' },
    interlude: { kicker: `บทที่ ${SEG.n}`, head: SEG.title, sub: '', mood: 'talk' },
    closing: { kicker: 'ขอบคุณที่ดูจนจบ', head: 'กดติดตามช่อง หุ้นอเมริกา', sub: 'มี Shorts หุ้นอเมริกาให้ดูทุกเช้า', mood: 'happy' },
  };
  const kind = SEG.id.startsWith('interlude') ? 'interlude' : SEG.id;
  const W = words[kind];
  $('kicker').textContent = W.kicker; $('head').textContent = W.head; $('sub').textContent = W.sub;
  const subsEl = LF.mountSubs($('stage'));
  subsEl.style.left = '1310px';   // keep subtitles right of the host
  subsEl.style.maxWidth = '1100px';
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  let lastHost = '';
  window.DUR = SEG.total;
  window.render = function (t) {
    const k = ease(t / 0.6);
    $('card').style.opacity = k;
    $('card').style.transform = `translateX(${(1 - k) * 80}px)`;
    $('host').style.transform = `translateY(${(1 - ease(t / 0.5)) * 120}px)`;
    const f = Math.min(SEG.mouth.length - 1, Math.floor(t * SEG.fps));
    const blink = (t % 3.7) > 3.58;
    const key = `${W.mood}|${SEG.mouth[f] || 0}|${blink}`;
    if (key !== lastHost) { $('host').innerHTML = hostSVG(W.mood, SEG.mouth[f] || 0, blink); lastHost = key; }
    LF.drawSubs(subsEl, SEG.subs, t);
  };
  window.TEXTS = function (t) {
    if (t < 0.6) return [];
    return ['kicker', 'head', 'sub'].filter(id => $(id).textContent).map(id => {
      const r = $(id).getBoundingClientRect();
      return { id, text: $(id).textContent, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
    });
  };
  await document.fonts.load('700 40px Mitr'); await document.fonts.load('500 40px Mitr'); await document.fonts.load('40px Itim');
  await document.fonts.ready;
  window.render(0);
  window.READY = true;
})();
```

- [ ] **Step 4: Visual check of the three frame kinds**

Write a throwaway fixture in the scratchpad and render stills with the lemo tool (library installed at `~/lemo-opuscar`):
```bash
S=/tmp/claude-0/s/869803983426/scratchpad/frame-check; rm -rf $S; mkdir -p $S
for k in opening interlude2 closing; do
  d=$S/$k; mkdir -p $d/fonts
  cp longform/frame/* $d/ && cp render/character.js $d/ && cp assets/fonts/*.ttf $d/fonts/
  python3 - "$d" "$k" <<'EOF'
import json, sys
d, k = sys.argv[1], sys.argv[2]
json.dump({"id": k, "kind": "frame", "n": 2, "title": "กลางน้ำ: ใครออกแบบชิป", "show_title": "ใยแมงมุมหุ้นเทคอเมริกา",
           "total": 4.0, "fps": 24, "mouth": [0, 1, 2, 3, 2, 1] * 20,
           "subs": [{"start": 0.3, "end": 3.9, "text": "ทุกบริษัทในจอนี้ผูกกันเป็นลูกโซ่"}]}, open(f"{d}/seg.json", "w"), ensure_ascii=False)
EOF
  (cd ~/lemo-opuscar && node core/render/still.mjs "$d" 2 --out "$S/stills" --prefix "${k}_")
done
ls $S/stills
```
Expected: three JPEGs. Open each with the Read tool: host bottom-left, card text right, red band top, subtitle box right of host, no clipped Thai text. Fix CSS if anything overlaps, then re-run.

- [ ] **Step 5: Commit**

```bash
git add longform/frame
git commit -m "longform: 16:9 channel frame page and subtitle layer"
```

---

### Task 4: Renderer + `_sample` fixture

**Files:**
- Create: `longform/tools/render_long.py`, `longform/tests/test_render_long.py`
- Create: `longform/episodes/_sample/script.json`, `longform/episodes/_sample/data.json`, `longform/episodes/_sample/film/index.html`

**Interfaces:**
- Consumes: `voice/timings.json` (Task 2), `longform/frame/*` (Task 3), `pipeline/make_video.py` `mouth_levels(wav, total, fps, silent, subs)`, `duration(path)`; lemo `core/render/video.mjs`, `still.mjs`, `mux.sh`.
- Produces: `render_long.offsets(timings) -> list[float]` (start second of each segment in the final video), `render_long.yt_chapters(timings) -> str` (YouTube chapter lines), `render_long.shifted(subs, lead) -> list`; files `<ep>/build/final.mp4`, `<ep>/build/chapters.txt`. CLI: `python longform/tools/render_long.py <ep> [--silent] [--only id,id] [--stills id:t,id:t]`.

- [ ] **Step 1: Write the failing tests** — `longform/tests/test_render_long.py`

```python
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from render_long import offsets, shifted, yt_chapters  # noqa: E402

TM = {"lead": 0.25, "segments": [
    {"id": "opening", "kind": "frame", "n": 0, "title": "", "total": 30.0},
    {"id": "interlude1", "kind": "frame", "n": 1, "title": "ต้นน้ำ", "total": 8.0},
    {"id": "ch1", "kind": "body", "n": 1, "title": "ต้นน้ำ", "total": 95.5},
    {"id": "interlude2", "kind": "frame", "n": 2, "title": "กลางน้ำ", "total": 8.0},
    {"id": "ch2", "kind": "body", "n": 2, "title": "กลางน้ำ", "total": 100.0},
    {"id": "closing", "kind": "frame", "n": 0, "title": "", "total": 20.0}]}


def test_offsets():
    assert offsets(TM) == [0.0, 30.0, 38.0, 133.5, 141.5, 241.5]


def test_yt_chapters():
    assert yt_chapters(TM).splitlines() == ["0:00 เปิดตอน", "0:30 บทที่ 1: ต้นน้ำ", "2:13 บทที่ 2: กลางน้ำ", "4:01 ปิดท้าย"]


def test_shifted():
    assert shifted([{"start": 0.0, "end": 1.0, "text": "a"}], 0.25) == [{"start": 0.25, "end": 1.25, "text": "a"}]
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 -m pytest longform/tests/test_render_long.py -q`
Expected: FAIL with `ModuleNotFoundError: No module named 'render_long'`

- [ ] **Step 3: Write `longform/tools/render_long.py`**

```python
"""Render a long-form episode: frame + body segments -> concat -> voice + music -> master.

Usage: python longform/tools/render_long.py longform/episodes/<dir> [--silent] [--only ch1,closing] [--stills ch1:5,ch1:40]
  --silent   render without voice (timings from a silent voice run)
  --only     render just these segments to build/<id>.mp4 (no final video)
  --stills   only write review stills (build/stills/<id>_<t>.jpg) and a contact sheet build/preview.jpg
Env: LEMO_LIB (default ~/lemo-opuscar), LEMO_ANGLE (passed through to the lemo renderer).
"""
import random
import shutil
import subprocess
import sys
from pathlib import Path

from lf_common import LONG, ROOT, env, read_json, write_json
from make_video import duration, mouth_levels

FPS = 24
LIB = Path(env("LEMO_LIB", str(Path.home() / "lemo-opuscar")))
FONTS = sorted((ROOT / "assets" / "fonts").glob("*.ttf"))


def run(cmd, cwd=None):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True, cwd=cwd)


def offsets(tm):
    out, acc = [], 0.0
    for s in tm["segments"]:
        out.append(round(acc, 3))
        acc += s["total"]
    return out


def _ts(sec):
    sec = int(sec)
    return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def yt_chapters(tm):
    lines = []
    for s, off in zip(tm["segments"], offsets(tm)):
        if s["id"] == "opening":
            lines.append(f"{_ts(off)} เปิดตอน")
        elif s["id"].startswith("interlude"):
            lines.append(f"{_ts(off)} บทที่ {s['n']}: {s['title']}")
        elif s["id"] == "closing":
            lines.append(f"{_ts(off)} ปิดท้าย")
    return "\n".join(lines)


def shifted(subs, lead):
    return [{"start": round(c["start"] + lead, 3), "end": round(c["end"] + lead, 3), "text": c["text"]} for c in subs]


def voice_wav(ep, seg, work):
    """Decode the segment voice to WAV padded to the segment length (lead silence + voice + tail)."""
    out = work / f"{seg['id']}.wav"
    lead_ms = int(read_json(ep / "voice" / "timings.json")["lead"] * 1000)
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ep / "voice" / seg["voice"]), "-af",
         f"aresample=48000,adelay={lead_ms},apad,atrim=0:{seg['total']}", "-ac", "1", str(out)])
    return out


def render_frame(ep, seg, tm, script, work, silent):
    d = work / f"page_{seg['id']}"
    shutil.rmtree(d, ignore_errors=True)
    (d / "fonts").mkdir(parents=True)
    for f in (LONG / "frame").iterdir():
        shutil.copy(f, d)
    shutil.copy(ROOT / "render" / "character.js", d)
    for f in FONTS:
        shutil.copy(f, d / "fonts")
    subs = shifted(seg["subs"], tm["lead"])
    raw = ep / "voice" / seg["voice"]
    wav = work / f"mouth_{seg['id']}.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-ac", "1", "-ar", "24000", str(wav)])
    mouth = mouth_levels(wav, seg["total"], fps=FPS, silent=silent, subs=subs)
    write_json(d / "seg.json", {"id": seg["id"], "kind": "frame", "n": seg["n"], "title": seg["title"],
                                "show_title": script["show_title"], "total": seg["total"], "subs": subs,
                                "mouth": mouth, "fps": FPS})
    return d, ""


def prepare_body(ep, tm):
    film = ep / "film"
    if not (film / "index.html").exists():
        raise SystemExit(f"missing {film}/index.html (the body film)")
    lf = film / "lf"
    (lf / "fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(LONG / "frame" / "subs.js", lf)
    for f in FONTS:
        shutil.copy(f, lf / "fonts")
    body = {s["id"]: dict(s, subs=shifted(s["subs"], tm["lead"])) for s in tm["segments"] if s["kind"] == "body"}
    write_json(lf / "timings.json", {"lead": tm["lead"], "segments": body})
    return film


def render_segment(ep, seg, tm, script, work, silent):
    if seg["kind"] == "frame":
        page, q = render_frame(ep, seg, tm, script, work, silent)
    else:
        page, q = prepare_body(ep, tm), f"ch={seg['n']}"
    out = work / f"{seg['id']}.mp4"
    cmd = ["node", str(LIB / "core" / "render" / "video.mjs"), str(page), "--fps", str(FPS), "--out", str(out)]
    if q:
        cmd += ["--q", q]
    run(cmd, cwd=LIB)
    got = duration(out)
    if abs(got - seg["total"]) > 0.5:
        raise SystemExit(f"{seg['id']}: video is {got:.2f} s, expected {seg['total']:.2f} s (check window.DUR)")
    return out


def stills(ep, tm, script, work, spec, silent):
    sdir = work / "stills"
    sdir.mkdir(parents=True, exist_ok=True)
    by_id = {s["id"]: s for s in tm["segments"]}
    shots = []
    for item in spec.split(","):
        sid, t = item.split(":")
        seg = by_id[sid]
        if seg["kind"] == "frame":
            page, q = render_frame(ep, seg, tm, script, work, silent)
        else:
            page, q = prepare_body(ep, tm), f"ch={seg['n']}"
        cmd = ["node", str(LIB / "core" / "render" / "still.mjs"), str(page), t, "--out", str(sdir), "--prefix", f"{sid}_"]
        if q:
            cmd += ["--q", q]
        run(cmd, cwd=LIB)
        shots.append(sdir / f"{sid}_{t}.jpg")
    py = LIB / ".venv" / "bin" / "python"
    run([str(py), str(LIB / "core" / "render" / "sheet.py"), str(work / "preview.jpg"), *map(str, shots), "--cols", "3"], cwd=LIB)
    print("preview:", work / "preview.jpg")


def master(ep, tm, script, work, parts, silent):
    lst = work / "concat.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    video = work / "video.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(video)])
    T = sum(s["total"] for s in tm["segments"])
    voice = work / "voice_full.wav"
    if silent:
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{T:.3f}", str(voice)])
    else:
        wavs = [voice_wav(ep, s, work) for s in tm["segments"]]
        (work / "voice.txt").write_text("".join(f"file '{w.name}'\n" for w in wavs), encoding="utf-8")
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "voice.txt"), "-c", "copy", str(voice)])
    music = sorted(p for p in (ROOT / "assets" / "music").glob("*") if p.suffix.lower() in (".mp3", ".wav", ".m4a", ".ogg"))
    mix = work / "mix.wav"
    if music:
        track = random.Random(script["date"]).choice(music)
        print("music:", track.name)
        fc = (f"[0:a]aresample=48000[v];[1:a]aresample=48000,volume=0.10,atrim=0:{T},afade=t=in:d=1,"
              f"afade=t=out:st={max(0, T - 3)}:d=3[m];[v][m]amix=inputs=2:duration=first:normalize=0[a]")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice), "-stream_loop", "-1", "-i", str(track),
             "-filter_complex", fc, "-map", "[a]", "-ac", "2", "-t", f"{T:.3f}", str(mix)])
    else:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice), "-ac", "2", "-ar", "48000", str(mix)])
    final = work / "final.mp4"
    run(["sh", str(LIB / "core" / "render" / "mux.sh"), str(video), str(mix), str(final), str(FPS), "0"], cwd=LIB)
    vd, ad = duration(video), duration(mix)
    if abs(vd - ad) > 1.0:
        raise SystemExit(f"audio {ad:.1f} s and video {vd:.1f} s differ by more than 1 s")
    fd = duration(final)
    if not script.get("is_sample") and not 480 <= fd <= 720:
        raise SystemExit(f"final video is {fd / 60:.1f} min, outside 8-12 min: not uploading")
    (work / "chapters.txt").write_text(yt_chapters(tm) + "\n", encoding="utf-8")
    print(f"done: {final} {fd / 60:.2f} min")


def main():
    ep = Path(sys.argv[1]).resolve()
    args = sys.argv[2:]
    opt = lambda k: args[args.index(k) + 1] if k in args else None  # noqa: E731
    silent = "--silent" in args
    script, tm = read_json(ep / "script.json"), read_json(ep / "voice" / "timings.json")
    if tm["silent"] != silent:
        raise SystemExit(f"voice/timings.json silent={tm['silent']} but --silent={silent}")
    if not (LIB / "core" / "render" / "video.mjs").exists():
        raise SystemExit(f"lemo library not found at {LIB} (set LEMO_LIB)")
    work = ep / "build"
    work.mkdir(exist_ok=True)
    if opt("--stills"):
        return stills(ep, tm, script, work, opt("--stills"), silent)
    only = set(opt("--only").split(",")) if opt("--only") else None
    parts = []
    for seg in tm["segments"]:
        if only and seg["id"] not in only:
            continue
        parts.append(render_segment(ep, seg, tm, script, work, silent))
    if only:
        print("rendered:", ", ".join(p.name for p in parts))
        return
    master(ep, tm, script, work, parts, silent)


if __name__ == "__main__":
    main()
```

Also add `build/` and `film/lf/` to git ignores: create `longform/.gitignore` with
```
episodes/*/build/
episodes/*/film/lf/
```

- [ ] **Step 4: Run unit tests**

Run: `python3 -m pytest longform/tests -q`
Expected: all tests pass (`21 passed`).

- [ ] **Step 5: Create the `_sample` fixture** (2 short chapters, sample rules)

`longform/episodes/_sample/data.json`
```json
{"asof": "2026-12-06", "companies": {},
 "facts": {"demo": {"text": "ตัวเลขทดสอบ", "numbers": ["42%"],
                    "source": {"name": "test", "url": "https://example.com", "date": "2026-12-06"}}}}
```
`longform/episodes/_sample/script.json`
```json
{"date": "2026-12-06", "is_sample": true, "style": "test", "show_title": "ตอนทดสอบระบบ",
 "title": "ทดสอบระบบวิดีโอยาว", "description": "ไฟล์ทดสอบ", "tags": ["ทดสอบ"],
 "opening": {"lines": ["สวัสดีครับ นี่คือตอนทดสอบระบบวิดีโอยาว"], "facts": []},
 "chapters": [
   {"title": "ภาพทดสอบ", "intro": ["มาเริ่มบทแรกกันเลย"], "lines": ["ตัวเลขทดสอบคือ 42% เพื่อเช็กว่าตัวตรวจทำงาน", "บรรทัดที่สองไว้ดูซับไตเติล"], "facts": ["demo"]},
   {"title": "บทที่สอง", "intro": ["ต่อกันที่บทที่สอง"], "lines": ["บทนี้สั้น ๆ ไว้ดูการต่อวิดีโอ"], "facts": []}],
 "closing": {"lines": ["จบการทดสอบ ขอบคุณครับ"], "facts": []}}
```
`longform/episodes/_sample/film/index.html` (minimal body page following the body film contract)
```html
<!doctype html><html lang="th"><head><meta charset="utf-8">
<style>@font-face{font-family:'Mitr';font-weight:500;src:url('lf/fonts/Mitr-Medium.ttf')}
html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#13213a}#s{position:relative;width:1920px;height:1080px}
#t{position:absolute;left:120px;top:120px;font:500 90px 'Mitr';color:#fffdf7}#bar{position:absolute;left:120px;top:320px;height:60px;background:#2fb36a}</style>
</head><body><div id="s"><div id="t"></div><div id="bar"></div></div>
<script src="lf/subs.js"></script>
<script>(async () => {
  const ch = new URLSearchParams(location.search).get('ch') || '1';
  const tm = await (await fetch('lf/timings.json')).json();
  const seg = tm.segments['ch' + ch];
  const subs = LF.mountSubs(document.getElementById('s'));
  document.getElementById('t').textContent = 'บทที่ ' + ch + ': ' + seg.title;
  window.DUR = seg.total;
  window.render = t => { document.getElementById('bar').style.width = (1680 * t / seg.total) + 'px'; LF.drawSubs(subs, seg.subs, t); };
  await document.fonts.load('500 40px Mitr'); window.render(0); window.READY = true;
})();</script></body></html>
```

- [ ] **Step 6: End-to-end silent run on `_sample`**

The session machine has ffmpeg 6; `mux.sh` needs 7. Install a static ffmpeg 7 in the scratchpad for local runs:
```bash
S=/tmp/claude-0/s/869803983426/scratchpad
curl -sL https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-n7.1-latest-linux64-gpl-7.1.tar.xz | tar xJ -C $S
export PATH=$S/ffmpeg-n7.1-latest-linux64-gpl-7.1/bin:$PATH && ffmpeg -version | head -1
python3 longform/tools/validate_long.py longform/episodes/_sample
python3 longform/tools/voice_long.py longform/episodes/_sample --silent
python3 longform/tools/render_long.py longform/episodes/_sample --silent
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate -of csv=p=0 longform/episodes/_sample/build/final.mp4
cat longform/episodes/_sample/build/chapters.txt
```
Expected: `OK: 2 chapters…`, `voice done: 6 segments…`, `done: …final.mp4 0.4x min`; ffprobe shows `video,1920,1080,24/1` and `audio`; chapters list 4 lines. If the static ffmpeg download is blocked, report it and run with `--only ch1,opening` (skips `mux.sh`) instead.
Also extract 3 frames and look at them: `ffmpeg -y -loglevel error -ss 3 -i longform/episodes/_sample/build/final.mp4 -frames:v 1 $S/f1.jpg` (and at the start of ch1 and closing), then Read them.

- [ ] **Step 7: Commit**

```bash
git add longform/tools/render_long.py longform/tests/test_render_long.py longform/.gitignore longform/episodes/_sample
git commit -m "longform: segment renderer, master and _sample fixture"
```
(`voice/` of `_sample` is committed too so L2 can be tested on it; it is small.)

---

### Task 5: Uploader + workflow L2

**Files:**
- Create: `longform/tools/upload_long.py`, `longform/tests/test_upload_long.py`, `.github/workflows/long-render.yml`

**Interfaces:**
- Consumes: `<ep>/script.json`, `<ep>/data.json`, `<ep>/build/final.mp4`, `<ep>/build/chapters.txt` (Task 4).
- Produces: `upload_long.build_body(script, data, chapters, privacy) -> dict` (YouTube `videos.insert` body); writes `<ep>/youtube.json` = `{video_id, url, privacy, title}`. CLI: `python longform/tools/upload_long.py <ep>`.

- [ ] **Step 1: Write the failing tests** — `longform/tests/test_upload_long.py`

```python
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from upload_long import build_body  # noqa: E402

S = {"title": "ก" * 120, "description": "เรื่องย่อ", "tags": ["หุ้นอเมริกา", "Nvidia"]}
D = {"facts": {"a": {"source": {"name": "10-K", "url": "https://a.example", "date": "2026-01-01"}},
               "b": {"source": {"name": "10-K", "url": "https://a.example", "date": "2026-01-01"}}}}
CH = "0:00 เปิดตอน\n0:30 บทที่ 1: ต้นน้ำ\n2:13 ปิดท้าย"


def test_body_fields():
    b = build_body(S, D, CH, "private")
    sn, st = b["snippet"], b["status"]
    assert len(sn["title"]) == 100 and sn["categoryId"] == "25" and sn["defaultAudioLanguage"] == "th"
    assert st["privacyStatus"] == "private" and st["selfDeclaredMadeForKids"] is False


def test_description_has_chapters_sources_disclaimer_no_shorts():
    d = build_body(S, D, CH, "private")["snippet"]["description"]
    assert "0:00 เปิดตอน" in d and d.count("https://a.example") == 1
    assert "ไม่ใช่คำแนะนำการลงทุน" in d and "#shorts" not in d.lower()
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `python3 -m pytest longform/tests/test_upload_long.py -q`
Expected: FAIL with `ModuleNotFoundError: No module named 'upload_long'`

- [ ] **Step 3: Write `longform/tools/upload_long.py`**

```python
"""Upload <ep>/build/final.mp4 as a long YouTube video (private by default).

Usage: python longform/tools/upload_long.py longform/episodes/<dir>
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, YT_PRIVACY (default private)
Writes <ep>/youtube.json; refuses to upload the same episode twice (except samples).
"""
import sys
from pathlib import Path

from lf_common import env, read_json, write_json


def build_body(script, data, chapters, privacy):
    desc = script["description"].strip() + "\n\n📖 สารบัญ\n" + chapters.strip()
    seen, src = set(), []
    for f in data.get("facts", {}).values():
        s = f.get("source", {})
        if s.get("url") and s["url"] not in seen:
            seen.add(s["url"])
            src.append(f"• {s.get('name', '')}: {s['url']}")
    if src:
        desc += "\n\n📚 แหล่งข้อมูล\n" + "\n".join(src[:20])
    desc += "\n\n⚠️ ไม่ใช่คำแนะนำการลงทุน ข้อมูลเพื่อการศึกษาเท่านั้น"
    desc += "\n\n" + " ".join("#" + t.replace(" ", "") for t in script.get("tags", [])[:5])
    return {"snippet": {"title": script["title"][:100], "description": desc[:4900], "tags": script.get("tags", [])[:15],
                        "categoryId": "25", "defaultLanguage": "th", "defaultAudioLanguage": "th"},
            "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}}


def main():
    ep = Path(sys.argv[1])
    script = read_json(ep / "script.json")
    done = ep / "youtube.json"
    if done.exists() and not script.get("is_sample"):
        print("already uploaded:", read_json(done))
        return
    if not env("YT_REFRESH_TOKEN"):
        print("::warning::YouTube secrets not set - skipping upload")
        return
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds = Credentials(None, refresh_token=env("YT_REFRESH_TOKEN"), client_id=env("YT_CLIENT_ID"),
                        client_secret=env("YT_CLIENT_SECRET"), token_uri="https://oauth2.googleapis.com/token",
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    chapters = (ep / "build" / "chapters.txt").read_text(encoding="utf-8")
    body = build_body(script, read_json(ep / "data.json"), chapters, env("YT_PRIVACY", "private"))
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(ep / "build" / "final.mp4"), mimetype="video/mp4",
                                                        chunksize=16 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"uploaded {int(status.progress() * 100)}%")
    info = {"video_id": resp["id"], "url": f"https://youtu.be/{resp['id']}",
            "privacy": body["status"]["privacyStatus"], "title": body["snippet"]["title"]}
    write_json(done, info)
    print("UPLOADED:", info["url"])


if __name__ == "__main__":
    main()
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `python3 -m pytest longform/tests -q`
Expected: all pass (`23 passed`).

- [ ] **Step 5: Write `.github/workflows/long-render.yml`**

```yaml
name: L2 - Long render & upload
# Starts when Claude pushes longform/episodes/<dir>/approved.json (owner approved the preview), or manually.
on:
  push:
    paths:
      - "longform/episodes/**/approved.json"
  workflow_dispatch:
    inputs:
      episode:
        description: "Folder in longform/episodes/"
        required: true
        default: "_sample"
      upload:
        description: "Upload to YouTube?"
        type: boolean
        default: false
permissions:
  contents: write
concurrency:
  group: long-render
  cancel-in-progress: false
env:
  LEMO_SHA: 439b98af08b04400f8fd8a8dd19cd773c0c96532
  LEMO_LIB: /home/runner/lemo-opuscar
  LEMO_OPUSCAR_HOME: /home/runner/lemo-opuscar
  LEMO_ANGLE: swiftshader
jobs:
  render:
    runs-on: ubuntu-latest
    timeout-minutes: 340
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Which episode?
        id: ep
        run: |
          if [ "${{ github.event_name }}" = "workflow_dispatch" ]; then
            echo "dir=longform/episodes/${{ inputs.episode }}" >> "$GITHUB_OUTPUT"
            echo "upload=${{ inputs.upload }}" >> "$GITHUB_OUTPUT"; exit 0
          fi
          f=$(git diff --name-only "${{ github.event.before }}" "${{ github.sha }}" -- 'longform/episodes/*/approved.json' 2>/dev/null | tail -1)
          [ -z "$f" ] && f=$(git show --name-only --pretty= HEAD -- 'longform/episodes/*/approved.json' | tail -1)
          if [ -z "$f" ]; then echo "dir=" >> "$GITHUB_OUTPUT"; exit 0; fi
          echo "dir=$(dirname "$f")" >> "$GITHUB_OUTPUT"
          case "$f" in *_sample*) echo "upload=false" >> "$GITHUB_OUTPUT";; *) echo "upload=true" >> "$GITHUB_OUTPUT";; esac
      - if: steps.ep.outputs.dir != ''
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - if: steps.ep.outputs.dir != ''
        uses: actions/setup-node@v4
        with:
          node-version: "20"
      - if: steps.ep.outputs.dir != ''
        name: Install tools (ffmpeg 7, Thai fonts, lemo library)
        run: |
          pip install -r requirements.txt
          sudo apt-get update -qq && sudo apt-get install -y -qq fonts-thai-tlwg xz-utils
          curl -sL https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-n7.1-latest-linux64-gpl-7.1.tar.xz | sudo tar xJ -C /opt
          echo /opt/ffmpeg-n7.1-latest-linux64-gpl-7.1/bin >> "$GITHUB_PATH"
          git clone -q https://github.com/lemomo-ai/lemo-opuscar.git "$LEMO_LIB"
          git -C "$LEMO_LIB" checkout -q "$LEMO_SHA"
          (cd "$LEMO_LIB" && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps)
          ffmpeg -version | head -1
      - if: steps.ep.outputs.dir != ''
        name: Check script and voice
        run: |
          D="${{ steps.ep.outputs.dir }}"
          python longform/tools/validate_long.py "$D"
          test -f "$D/voice/timings.json" || { echo "::error::no voice yet - run L1 first"; exit 1; }
          test -f "$D/film/index.html" || { echo "::error::no body film in $D/film"; exit 1; }
      - if: steps.ep.outputs.dir != ''
        name: Render
        run: |
          D="${{ steps.ep.outputs.dir }}"
          if python -c "import json,sys; sys.exit(0 if json.load(open('$D/voice/timings.json'))['silent'] else 1)"; then
            python longform/tools/render_long.py "$D" --silent
          else python longform/tools/render_long.py "$D"; fi
      - if: steps.ep.outputs.dir != ''
        name: Keep a copy of the video (downloadable for 14 days)
        uses: actions/upload-artifact@v4
        with:
          name: long-video
          path: |
            ${{ steps.ep.outputs.dir }}/build/final.mp4
            ${{ steps.ep.outputs.dir }}/build/chapters.txt
          retention-days: 14
      - if: steps.ep.outputs.dir != '' && steps.ep.outputs.upload == 'true'
        name: Upload to YouTube (private)
        env:
          YT_CLIENT_ID: ${{ secrets.YT_CLIENT_ID }}
          YT_CLIENT_SECRET: ${{ secrets.YT_CLIENT_SECRET }}
          YT_REFRESH_TOKEN: ${{ secrets.YT_REFRESH_TOKEN }}
          YT_PRIVACY: private
        run: python longform/tools/upload_long.py "${{ steps.ep.outputs.dir }}"
      - if: steps.ep.outputs.dir != '' && steps.ep.outputs.upload == 'true'
        name: Save episode + upload record on main
        run: |
          D="${{ steps.ep.outputs.dir }}"
          [ -f "$D/youtube.json" ] || { echo "not uploaded, nothing to save"; exit 0; }
          mkdir -p /tmp/ep && cp "$D/script.json" "$D/data.json" "$D/youtube.json" "$D/ที่มา.md" /tmp/ep/
          git config user.name "shorts-bot"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git stash -u -q || true
          git fetch -q origin main && git checkout -q -B main origin/main
          mkdir -p "$D" && cp /tmp/ep/* "$D/"
          git add "$D"
          git diff --cached --quiet && exit 0
          git commit -m "uploaded: $D [skip ci]"
          for i in 1 2 3; do git pull -q --rebase origin main && git push origin main && break; sleep 5; done
```

- [ ] **Step 6: Lint, commit, push and test both workflows on GitHub with `_sample`**

```bash
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/long-render.yml')); print('yaml ok')"
echo '{"approved_by": "test", "date": "2026-12-06"}' > longform/episodes/_sample/approved.json
git add longform/tools/upload_long.py longform/tests/test_upload_long.py .github/workflows/long-render.yml longform/episodes/_sample/approved.json
git commit -m "longform: uploader and L2 workflow"
git push -u origin ccr-4159c39d-4wcy6x
```
Then watch the run with `gh api repos/obsidianonly/shorts/actions/runs?branch=ccr-4159c39d-4wcy6x&per_page=5` and its jobs. Expected: L2 renders `_sample` (no upload, `_sample` path forces `upload=false`) and the artifact `long-video` exists. Pushing `_sample/script.json` earlier (Task 4 commit) also triggered L1: check it validated, made voice (real Gemini voice if the secret is set), and pushed a `voice:` commit — then `git pull` before continuing. If a run fails, fix and re-push (no empty commits).

---

### Task 6: Weekly instructions, docs and the Sunday scheduled task

**Files:**
- Create: `longform/README.md`, `longform/WEEKLY.md`
- Modify: `CLAUDE.md` (append one bullet)

**Interfaces:**
- Consumes: everything above. Produces: the scheduled task (trigger id recorded in `longform/README.md`).

- [ ] **Step 1: Write `longform/WEEKLY.md`** (instructions the Sunday session follows; English, owner messages in Thai)

```markdown
# Weekly long-form episode — instructions for Claude

You run on Sunday 03:00 Thai time. The owner (Thai, not a developer) answers later in the day: write to them in
simple Thai, one question at a time. Never touch the Shorts pipeline (`pipeline/`, `render/`, `automation/`).

## 1. Propose (this session, right away)
1. `cd` to the repo, branch per the session's git rules. Read `longform/README.md` and the last 4 episodes'
   `script.json` under `longform/episodes/` (avoid repeating a company within 4 weeks).
2. Gather fresh context: `python3 pipeline/fetch_data.py` style data (see that file's usage) and the week's news via
   web search. Pick 3 deep-dive candidates (one US company/story each).
3. Write `longform/episodes/<YYYY-MM-DD>-<slug>/topic.md` with the 3 candidates: ticker, angle (one sentence),
   why now, which 2 lemo styles could fit. Commit + push.
4. Message the owner in Thai: the 3 options with one-line reasons, ask them to reply 1 / 2 / 3. End the turn.

## 2. After the owner picks
1. Research facts: filings (10-K/10-Q/20-F, earnings releases), reputable news. Every number or relationship goes
   into `data.json` `facts` with `numbers`, `source.name`, `source.url`, `source.date`.
2. Choose the style: read `~/lemo-opuscar/styles/README.md` and 2–3 candidate `STYLE.md` files; prefer 2D-canvas
   styles; never a ✦ style (needs an image generator we do not have).
3. Write `script.json` (format in `longform/README.md`): 5–6 chapters, ~10 min total. Run
   `python3 longform/tools/validate_long.py <ep>` until it prints OK. Commit + push → L1 makes the voice.
4. Wait for the `voice:` commit (`gh api repos/obsidianonly/shorts/commits?sha=<branch>&per_page=3`), then `git pull`.

## 3. Film and preview
1. Library: `sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh` (clone/update) and `… setup.sh deps`.
   Follow `~/lemo-opuscar/AGENTS.md` and `DIRECTOR.md`: write `film/TREATMENT.md` (3 structures + choice) before
   opening the style's demo; then `setup.sh demo <slug>` to learn techniques only.
2. Write `film/index.html` (+ any js) to the body film contract in `longform/README.md`, timed to
   `film/lf/timings.json` (created by `render_long.py`; run `--stills` once to generate it).
3. Preview: `python3 longform/tools/render_long.py <ep> --stills ch1:5,ch1:40,ch2:20,ch3:30,ch4:30,ch5:60,interlude1:3`
   → `build/preview.jpg`. Copy it to `<ep>/preview.jpg`, commit, push, and show it to the owner with a one-line
   logline. Ask: "ผ่าน" or what to change. One fix round.

## 4. Approve → render
When the owner says ผ่าน: write `<ep>/approved.json` = `{"approved_by": "owner", "date": "<today>"}`, commit, push →
L2 renders and uploads private. Tell the owner: when it finishes, open YouTube Studio → Content → make it Public.
```

- [ ] **Step 2: Write `longform/README.md`**

```markdown
# Long-form deep dives (10 min, weekly)

Separate from the daily Shorts. Design: `docs/superpowers/specs/2026-12-06-longform-weekly-design.md`.
Weekly steps for Claude: `WEEKLY.md`.

## Flow
script.json + data.json (Claude) → push → **L1 - Long voice** (GitHub) commits voice/ →
film/ + preview.jpg (Claude) → owner says ผ่าน → approved.json → **L2 - Long render & upload** (GitHub) →
private video on the channel → owner makes it Public.

## Files per episode (`episodes/<YYYY-MM-DD>-<slug>/`)
topic.md · data.json · script.json · ที่มา.md (written by the validator) · voice/ (L1) · film/ (body film) ·
preview.jpg · approved.json · youtube.json (after upload). `build/` and `film/lf/` are generated, not committed.

## Formats
(Copy the `data.json`, `script.json`, `voice/timings.json` formats and the body film contract from the plan
`docs/superpowers/plans/2026-12-06-longform-weekly.md`, section "Formats", verbatim.)

## Local commands
python3 longform/tools/validate_long.py <ep>
python3 longform/tools/voice_long.py <ep> --silent          # no Gemini key: silent timing for drafts
python3 longform/tools/render_long.py <ep> --silent --stills ch1:5,ch2:20
python3 -m pytest longform/tests -q
Rendering the final film locally needs ffmpeg 7 (`mux.sh`); CI downloads it.

## Scheduled task
Sunday 03:00 Asia/Bangkok, fresh session, prompt = "Follow longform/WEEKLY.md section 1." Trigger id: <filled in Step 4>
```
(In Step 2 itself, paste the Formats section text — do not leave the parenthetical.)

- [ ] **Step 3: Append to `CLAUDE.md`**

```markdown
- Weekly 10-minute long-form videos live in `longform/` (separate from the Shorts; uses the lemo-opuscar library at `~/lemo-opuscar`). Read `longform/README.md` and `longform/WEEKLY.md` before working on them. Workflows: "L1 - Long voice", "L2 - Long render & upload".
```

- [ ] **Step 4: Create the scheduled task**

Load `mcp__claude-code-remote__create_trigger` and call it with:
- `name`: "วิดีโอยาวประจำสัปดาห์: เสนอหัวข้อ"
- `cron_expression`: `CRON_TZ=Asia/Bangkok 0 3 * * 0` (owner asked for exactly 03:00 Sunday; quota is free then)
- `create_new_session_on_fire`: true, `initiation`: `human_request`
- `prompt`: "You are working in the obsidianonly/shorts repository. Follow longform/WEEKLY.md section 1 (propose 3 topics for this week's long-form video and ask the owner in Thai)."
- `notifications`: `{"push": true}`
Record the returned trigger id in `longform/README.md`. If the result warns that fired sessions will not have the repository, tell the owner and keep the task disabled until fixed.

- [ ] **Step 5: Commit**

```bash
git add longform/README.md longform/WEEKLY.md CLAUDE.md
git commit -m "longform: weekly instructions, docs, scheduled task"
git push -u origin ccr-4159c39d-4wcy6x
```

---

### Task 7: Pilot research + script ("the US big-tech web")

**Files:**
- Create: `longform/episodes/2026-12-06-tech-web/data.json`, `script.json` (and `ที่มา.md` via validator)

This task is research and writing, not code; its acceptance criteria are exact.

- [ ] **Step 1: Map the web.** Research (filings + reputable news, latest available as of 2026-12-06) and record facts for at least these links, each with numbers and sources:
  - **Upstream (materials, tools, manufacturing):** ASML → TSMC/Samsung/Intel (EUV tools); TSMC → Nvidia/Apple/AMD/Broadcom/Qualcomm (foundry; customer revenue shares); SK Hynix/Micron/Samsung → Nvidia/AMD (HBM memory).
  - **Midstream (chip design, networking, servers):** Nvidia, AMD, Broadcom (custom AI chips for Google/Meta), Marvell, Arm (licences), Super Micro/Dell (servers).
  - **Downstream (cloud + platforms + apps):** Microsoft, Amazon (AWS), Alphabet (Google Cloud), Meta, Oracle, Apple, Tesla; their capex on AI data centres; Nvidia's customer concentration.
  - **Money links:** stakes/loans/investment deals (e.g. Microsoft–OpenAI, Amazon/Google–Anthropic, Nvidia investments in customers such as CoreWeave/OpenAI, Oracle's financing for data centres), circular deals (vendor financing).
  - **Ripple scenarios:** 2–3 worked chains, e.g. "cloud capex cut → Nvidia orders → TSMC/HBM → ASML", with % exposure numbers from the facts.
  Every fact: `numbers` exactly as written in narration, `source.url`, `source.date`. Only claims a source states; when a number is an estimate, the narration says so.
- [ ] **Step 2: Write `script.json`:** 6 chapters — (1) ทำไมต้องรู้แผนที่นี้ + ภาพรวม 3 ชั้น, (2) ต้นน้ำ, (3) กลางน้ำ, (4) ปลายน้ำ, (5) เส้นเงิน: ใครกู้/ลงทุนในใคร, (6) โดมิโน: ถ้าใครยอดตก ใครโดนต่อ. `style` = chosen in Task 8 Step 1 (fill now with the leading candidate, may change). Disclaimer line in closing.
- [ ] **Step 3: Validate and commit**

```bash
python3 longform/tools/validate_long.py longform/episodes/2026-12-06-tech-web
git add longform/episodes/2026-12-06-tech-web
git commit -m "longform pilot: research and script (US big-tech web)"
git push -u origin ccr-4159c39d-4wcy6x
```
Expected: `OK: 6 chapters, about 9.5–10.5 min`. L1 runs; wait for the `voice:` commit and `git pull`.

---

### Task 8: Pilot film + preview + 1-minute excerpt

**Files:**
- Create: `longform/episodes/2026-12-06-tech-web/film/TREATMENT.md`, `film/index.html` (+ js modules), `preview.jpg`

- [ ] **Step 1: Pick the style.** Candidates that suit a network/supply-chain explainer on 2D canvas: read their `STYLE.md` in `~/lemo-opuscar/styles/` (e.g. Isometric Infographic, Assembly-Line Diagram, Whiteboard Explainer, Visual Investigation/Halftone Dossier, Swiss Motion Graphics). Choose one, set `script.json` `style`, note why in `TREATMENT.md`.
- [ ] **Step 2: Treatment.** Per `~/lemo-opuscar/DIRECTOR.md` §4: three candidate structures and the choice, shot list per chapter timed to `voice/timings.json`. Only then `sh …/setup.sh demo <slug>` and read its techniques.
- [ ] **Step 3: Build the film** to the body film contract (one page, `?ch=N`), with one recurring "map" of companies (upstream→midstream→downstream lanes, logos/names, arrows for sell/buy/lend) that each chapter zooms into; chapter 6 animates the domino ripple. Every number drawn must come from `data.json`.
- [ ] **Step 4: Preview sheet and owner approval**

```bash
python3 longform/tools/render_long.py longform/episodes/2026-12-06-tech-web --stills ch1:5,ch2:20,ch2:60,ch3:30,ch4:40,ch5:30,ch6:20,ch6:70,interlude2:3
cp longform/episodes/2026-12-06-tech-web/build/preview.jpg longform/episodes/2026-12-06-tech-web/preview.jpg
```
(Uses the real voice timings from L1; drop `--silent` accordingly.) Read the sheet yourself first and fix obvious problems. Commit + push `film/` and `preview.jpg`; show the owner the sheet + logline; one fix round.
- [ ] **Step 5: 1-minute excerpt (the agreed test clip).** Render chapter 2 (upstream) alone: `python3 longform/tools/render_long.py <ep> --only interlude2,ch2` and send `build/ch2.mp4` to the owner with SendUserFile (silent picture is fine; say so).

---

### Task 9: Pilot render, upload and cost report

- [ ] **Step 1:** When the owner says ผ่าน: write `longform/episodes/2026-12-06-tech-web/approved.json` = `{"approved_by": "owner", "date": "<today>"}`, commit, push → L2.
- [ ] **Step 2:** Watch the L2 run until it finishes (`gh api repos/obsidianonly/shorts/actions/runs?branch=<branch>&per_page=5`). On failure: read the log, fix, push again.
- [ ] **Step 3:** Report to the owner in Thai: video link (private), length, L2 run time, how many sessions/turns the episode took, and a recommendation: keep approach 1 or move to approach 3. Remind them: YouTube Studio → Public.
- [ ] **Step 4:** Ask the owner whether to open a pull request to merge `longform/` into `main` (needed so "Run workflow" buttons appear for L1/L2 and the Sunday session starts from main). Do not open it without their yes.
