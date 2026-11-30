"""Check episodes/<date>/script.json against the format and against data.json.

Usage: python pipeline/validate_script.py episodes/2026-11-27
Exit code 1 with a list of problems if anything is wrong.
"""
import sys
from pathlib import Path

from common import logo_file, read_json

TYPES = {"hook", "stats", "bars", "news", "list", "outro"}


def main():
    ep = Path(sys.argv[1])
    s = read_json(ep / "script.json")
    data = read_json(ep / "data.json") if (ep / "data.json").exists() else None
    errs = []
    for k in ["date", "title", "description", "tags", "scenes"]:
        if not s.get(k):
            errs.append(f"missing field: {k}")
    if len(s.get("title", "")) > 100:
        errs.append("title longer than 100 characters")
    scenes = s.get("scenes", [])
    if not 3 <= len(scenes) <= 7:
        errs.append("need 3-7 scenes")
    if scenes and scenes[-1].get("type") != "outro":
        errs.append("last scene must be outro")
    srcs = s.get("sources", [])
    need = 0 if s.get("is_sample") else (1 if s.get("day_type") in ("saturday", "sunday") else 2)
    good = [x for x in srcs if isinstance(x, dict) and x.get("name") and str(x.get("url", "")).startswith("http")]
    if len(good) < need:
        errs.append(f"sources: need at least {need} entries with name + url (got {len(good)})")
    total_chars = 0
    for i, sc in enumerate(scenes):
        t = sc.get("type")
        if t not in TYPES:
            errs.append(f"scene {i}: unknown type {t}")
        n = sc.get("narration", "")
        if not n:
            errs.append(f"scene {i}: empty narration")
        total_chars += len(n)
        minlen = {"bars": 45, "list": 60, "stats": 45}.get(t, 20)
        if n and len(n) < minlen:
            errs.append(f"scene {i} ({t}): narration only {len(n)} characters; needs at least {minlen} so the animation has time to play")
        if sc.get("ticker") and not logo_file(sc["ticker"]):
            errs.append(f"scene {i}: no logo for {sc['ticker']}")
        for it in sc.get("items", []) or []:
            if it.get("ticker") and not logo_file(it["ticker"]):
                errs.append(f"scene {i}: no logo for {it['ticker']}")
        if t == "hook" and not sc.get("ticker") and not (sc.get("kicker") and sc.get("badge")):
            errs.append(f"scene {i}: market-wide hook (no ticker) needs 'kicker' and 'badge' so the opening frame is not empty")
        if t == "bars":
            v, lab = sc.get("values", []), sc.get("labels", [])
            if not v or len(v) != len(lab) or not all(isinstance(x, (int, float)) for x in v):
                errs.append(f"scene {i}: bars need numeric values with matching labels")
        if t == "hook" and data and data.get("primary") and sc.get("change_pct") is not None:
            allowed = {data["primary"]["ticker"]: data["primary"].get("change_pct")}
            for b in data.get("backups", []):
                allowed[b["ticker"]] = b.get("change_pct")
            tk = sc.get("ticker")
            if tk not in allowed:
                errs.append(f"scene {i}: ticker {tk} is not a verified candidate in data.json")
            elif allowed[tk] is not None and abs(allowed[tk] - sc["change_pct"]) > 0.05:
                errs.append(f"scene {i}: change_pct {sc['change_pct']} differs from data.json {allowed[tk]}")
    # Gemini Thai voice speaks about 14 characters per second (measured): 30-45 s video = ~400-600 characters
    if not s.get("is_sample") and not 400 <= total_chars <= 600:
        errs.append(f"narration is {total_chars} characters; need 400-600 (30-45 seconds). Normal day ~420-480, big news day up to 600")
    if errs:
        print("PROBLEMS:\n- " + "\n- ".join(errs))
        sys.exit(1)
    print(f"script OK ({len(scenes)} scenes, {total_chars} narration characters)")


if __name__ == "__main__":
    main()
