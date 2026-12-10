"""Check episodes/<date>/script.json against the format and against data.json.

Usage: python pipeline/validate_script.py episodes/2026-11-27
Exit code 1 with a list of problems if anything is wrong.
"""
import re
import sys
import unicodedata
from pathlib import Path

from common import logo_file, read_json

TYPES = {"hook", "stats", "bars", "news", "list", "outro", "business", "chain"}
ICONS = {"cloud", "chip", "phone", "car", "pill", "building", "cart", "money", "factory", "people", "ad", "game"}
PCT = re.compile(r"(-?\d+(?:\.\d+)?)\s*%")


def known_changes(data):
    """ticker -> list of verified % changes found anywhere in data.json (day or week)."""
    out = {}
    def add(t, v):
        if t and isinstance(v, (int, float)):
            out.setdefault(t, []).append(float(v))
    if not data:
        return out
    p = data.get("primary") or {}
    add(p.get("ticker"), p.get("change_pct"))
    for x in p.get("peers_today", []) or []:
        add(x.get("ticker"), x.get("change_pct"))
    for x in data.get("backups", []) or []:
        add(x.get("ticker"), x.get("change_pct"))
    for x in data.get("top_movers", []) or []:
        add(x.get("ticker"), x.get("change_pct"))
    for x in data.get("selection", []) or []:
        add(x.get("ticker"), x.get("pct"))
    w = data.get("week") or {}
    for x in (w.get("gainers", []) or []) + (w.get("losers", []) or []):
        add(x.get("ticker"), x.get("week_change_pct"))
    return out


def check_chain_value(i, node, changes, errs):
    m = PCT.search(str(node.get("value", "")))
    if not m:
        return
    v = abs(float(m.group(1)))
    t = node.get("ticker")
    vals = changes.get(t)
    if not vals:
        errs.append(f"scene {i}: chain node {t} shows {node['value']} but data.json has no change for {t}; remove the value or pick a ticker from data.json")
    elif not any(abs(abs(x) - v) <= 0.05 for x in vals):
        errs.append(f"scene {i}: chain node {t} value {node['value']} does not match data.json ({', '.join(f'{x:+.2f}%' for x in vals)})")


HOOK_MAX = 25  # visible characters in the hook's first phrase: viewers decide to stay in the first 2 s


def hook_first_phrase_len(narration):
    """Visible characters (Thai combining marks not counted) before the first space, ? or !."""
    first = re.split(r"[\s?!？！]", narration.strip(), maxsplit=1)[0]
    return sum(1 for c in first if unicodedata.category(c) != "Mn")


def hook_errors(i, sc):
    if sc.get("type") != "hook" or not sc.get("narration"):
        return []
    n = hook_first_phrase_len(sc["narration"])
    if n <= HOOK_MAX:
        return []
    first = re.split(r"[\s?!？！]", sc["narration"].strip(), maxsplit=1)[0]
    return [f'scene {i} (hook): first phrase "{first}" is {n} characters (max {HOOK_MAX}). Open with a short punch '
            f'(a question or a contrast, e.g. "ข่าวดีแท้ๆ ทำไมหุ้นร่วง?") and put a space after it']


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
    if not 5 <= len(scenes) <= 9:
        errs.append("need 5-9 scenes")
    if scenes and scenes[-1].get("type") != "outro":
        errs.append("last scene must be outro")
    srcs = s.get("sources", [])
    need = 0 if s.get("is_sample") else (1 if s.get("day_type") in ("saturday", "sunday") else 2)
    good = [x for x in srcs if isinstance(x, dict) and x.get("name") and str(x.get("url", "")).startswith("http")]
    if len(good) < need:
        errs.append(f"sources: need at least {need} entries with name + url (got {len(good)})")
    changes = known_changes(data)
    total_chars = 0
    for i, sc in enumerate(scenes):
        t = sc.get("type")
        if t not in TYPES:
            errs.append(f"scene {i}: unknown type {t}")
        n = sc.get("narration", "")
        if not n:
            errs.append(f"scene {i}: empty narration")
        total_chars += len(n)
        minlen = {"bars": 45, "list": 60, "stats": 45, "business": 50, "chain": 60}.get(t, 20)
        if n and len(n) < minlen:
            errs.append(f"scene {i} ({t}): narration only {len(n)} characters; needs at least {minlen} so the animation has time to play")
        if sc.get("ticker") and not logo_file(sc["ticker"]):
            errs.append(f"scene {i}: no logo for {sc['ticker']}")
        for it in sc.get("items", []) or []:
            if it.get("ticker") and not logo_file(it["ticker"]):
                errs.append(f"scene {i}: no logo for {it['ticker']}")
        errs += hook_errors(i, sc)
        if t == "hook" and not sc.get("ticker") and not (sc.get("kicker") and sc.get("badge")):
            errs.append(f"scene {i}: market-wide hook (no ticker) needs 'kicker' and 'badge' so the opening frame is not empty")
        if t == "bars":
            v, lab = sc.get("values", []), sc.get("labels", [])
            if not v or len(v) != len(lab) or not all(isinstance(x, (int, float)) for x in v):
                errs.append(f"scene {i}: bars need numeric values with matching labels")
        if t == "business":
            items = sc.get("items") or []
            if not 2 <= len(items) <= 3:
                errs.append(f"scene {i}: business needs 2-3 items")
            for it in items:
                if it.get("icon") not in ICONS:
                    errs.append(f"scene {i}: business icon {it.get('icon')!r} not one of {', '.join(sorted(ICONS))}")
                if not it.get("label"):
                    errs.append(f"scene {i}: business item needs a label")
        if t == "chain":
            src = sc.get("from") or {}
            if not src.get("label"):
                errs.append(f"scene {i}: chain needs 'from' with a 'label' (the first domino)")
            if src.get("ticker") and not logo_file(src["ticker"]):
                errs.append(f"scene {i}: no logo for {src['ticker']}")
            nodes = sc.get("nodes") or []
            if not 2 <= len(nodes) <= 4:
                errs.append(f"scene {i}: chain needs 2-4 nodes")
            for nd in nodes:
                if not nd.get("ticker"):
                    errs.append(f"scene {i}: every chain node needs a ticker")
                elif not logo_file(nd["ticker"]):
                    errs.append(f"scene {i}: no logo for {nd['ticker']}")
                elif data:
                    check_chain_value(i, nd, changes, errs)
        if t == "hook" and data and data.get("primary") and sc.get("change_pct") is not None:
            allowed = {data["primary"]["ticker"]: data["primary"].get("change_pct")}
            for b in data.get("backups", []):
                allowed[b["ticker"]] = b.get("change_pct")
            tk = sc.get("ticker")
            if tk not in allowed:
                errs.append(f"scene {i}: ticker {tk} is not a verified candidate in data.json")
            elif allowed[tk] is not None and abs(allowed[tk] - sc["change_pct"]) > 0.05:
                errs.append(f"scene {i}: change_pct {sc['change_pct']} differs from data.json {allowed[tk]}")
    # Gemini Thai voice speaks about 12 characters per second (measured on real runs, slower on long scripts): 60-90 s video = ~720-1080 characters
    if not s.get("is_sample") and not 720 <= total_chars <= 1080:
        errs.append(f"narration is {total_chars} characters; need 720-1080 (60-90 seconds). Normal day ~800-950, big news day up to 1080")
    if errs:
        print("PROBLEMS:\n- " + "\n- ".join(errs))
        sys.exit(1)
    print(f"script OK ({len(scenes)} scenes, {total_chars} narration characters)")


if __name__ == "__main__":
    main()
