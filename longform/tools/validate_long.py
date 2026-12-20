"""Check a long-form episode before voice/render.

Usage: python longform/tools/validate_long.py longform/episodes/<dir>
Exit 1 with a list of problems, else writes <dir>/ที่มา.md and prints the estimated length.
"""
import re
import sys
from pathlib import Path

from lf_common import ROOT, est_seconds, read_json, segments

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?%?")
REQUIRED = ["date", "style", "show_title", "title", "description", "tags", "opening", "chapters", "closing"]
MAX_LINE = 160
THUMB_MAX_CHARS = 16
MOODS = ("talk", "happy", "worried")
ACCENTS = ("red", "green", "yellow")


def check_thumbnail(th, ep=None):
    """Optional script.json "thumbnail": {text: [1-2 lines <= 16 chars], mood, logos: [<= 6 tickers, <= 10 with layout web, 1 with board, 0 with photo], accent, layout; board: price, change; photo: bg (an image inside the episode), badge, badge_label}."""
    errs = []
    if not isinstance(th, dict):
        return ["thumbnail must be an object"]
    text = th.get("text")
    if not isinstance(text, list) or not 1 <= len(text) <= 2 or not all(isinstance(t, str) and t.strip() for t in text):
        errs.append("thumbnail.text must be a list of 1-2 non-empty strings")
    else:
        for t in text:
            if len(t.replace("\u200b", "")) > THUMB_MAX_CHARS:
                errs.append(f"thumbnail.text line longer than {THUMB_MAX_CHARS} characters: {t}")
    if "mood" in th and th["mood"] not in MOODS:
        errs.append(f"thumbnail.mood must be one of {'/'.join(MOODS)}")
    if "accent" in th and th["accent"] not in ACCENTS:
        errs.append(f"thumbnail.accent must be one of {'/'.join(ACCENTS)}")
    if "layout" in th and th["layout"] not in ("fan", "web", "domino", "board", "photo"):
        errs.append("thumbnail.layout must be fan, web, domino, board or photo")
    if th.get("layout") == "photo":
        bg = th.get("bg")
        if not isinstance(bg, str) or not re.fullmatch(r"[A-Za-z0-9_\-/]+\.(jpg|jpeg|png)", bg) or ".." in bg:
            errs.append("thumbnail.bg must be a .jpg/.png path inside the episode folder for the photo layout")
        elif ep is not None and not (Path(ep) / bg).is_file():
            errs.append(f"thumbnail background not found: {bg}")
        for k, n in (("badge", 10), ("badge_label", 24)):
            if k in th and (not isinstance(th[k], str) or not 1 <= len(th[k]) <= n):
                errs.append(f"thumbnail.{k} must be a short string (<= {n} characters) for the photo layout")
    if th.get("layout") == "board":
        for k, n in (("ticker", 6), ("price", 8), ("change", 8)):
            if k in th and (not isinstance(th[k], str) or not 1 <= len(th[k]) <= n):
                errs.append(f"thumbnail.{k} must be a short string (<= {n} characters) for the board layout")
    cap = {"web": 10, "domino": 4, "board": 1, "photo": 0}.get(th.get("layout"), 6)
    logos = th.get("logos", [])
    if not isinstance(logos, list) or len(logos) > cap:
        errs.append(f"thumbnail.logos must be a list of at most {cap} tickers ({th.get('layout', 'fan')} layout)")
    else:
        for t in logos:
            if th.get("layout") == "domino" and t in ("@house", "@bank"):
                continue
            found = isinstance(t, str) and re.fullmatch(r"[A-Za-z0-9.\-]+", t) and (
                (ROOT / "assets" / "logos" / f"{t}.png").exists()
                or (ep is not None and (Path(ep) / "film" / "logos" / f"{t}.png").exists()))
            if not found:
                errs.append(f"thumbnail logo not found: {t} (assets/logos/{t}.png)")
    return errs


def numbers_in(text):
    return [n.replace(",", "") for n in NUM.findall(text)]


def _free(n):
    """Numbers allowed without a fact: years and small counts (บทที่ 3, 5 บริษัท)."""
    if n.endswith("%") or "." in n:
        return False
    v = int(n)
    return v <= 10 or 1900 <= v <= 2100


def check(script, data, ep=None):
    errs = []
    m = script.get("music")
    if m is not None and not any((ROOT / d / str(m)).is_file() for d in ("longform/music", "assets/music")):
        errs.append(f"music track not found: {m} (put it in longform/music/)")
    for k in REQUIRED:
        if k not in script:
            errs.append(f"missing key: {k}")
    if errs:
        return errs
    sample = bool(script.get("is_sample"))
    pr = script.get("pronounce", {})
    if not isinstance(pr, dict) or not all(isinstance(k, str) and k and isinstance(v, str) and v for k, v in pr.items()):
        errs.append('pronounce must be {"written": "spoken", ...} with non-empty text')
    if len(script["title"]) > 100:
        errs.append("title longer than 100 characters")
    if "thumbnail" in script:
        errs += check_thumbnail(script["thumbnail"], ep)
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
    lo, hi = (5, 720) if sample else (480, 660)
    if not lo <= secs <= hi:
        errs.append(f"length: about {secs:.0f} s (need {lo}-{hi} s; ~12 chars/s; real Gemini is ~6% slower, so the cap is 660)")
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
    errs = check(script, data, ep)
    if errs:
        print("PROBLEMS:\n- " + "\n- ".join(errs))
        sys.exit(1)
    (ep / "ที่มา.md").write_text(sources_md(script, data), encoding="utf-8")
    print(f"OK: {len(script['chapters'])} chapters, about {est_seconds(script) / 60:.1f} min")


if __name__ == "__main__":
    main()
