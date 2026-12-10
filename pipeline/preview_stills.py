"""Still frames of an episode in one look, plus a contact sheet (no voice, timing from text length).

Usage: python3 pipeline/preview_stills.py episodes/2026-12-08 dossier [--out DIR] [--times 0,0.7,1.5]
Default times: 0, 0.7, 1.5 and, for every scene, 0.5 s after its start and its last third.
Writes DIR/<theme>_t<time>.jpg and DIR/<theme>_sheet.jpg (default DIR: <episode>/build/stills).
"""
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, logo_file, read_json, write_json  # noqa: E402
from make_video import logo_background, timing  # noqa: E402


def silent_show(ep, theme):
    script = read_json(ep / "script.json")
    voice_len = sum(len(s["narration"]) for s in script["scenes"]) / 12.0
    tm = timing(script["scenes"], voice_len, [])
    tickers = set()
    for s in script["scenes"]:
        if s.get("ticker"):
            tickers.add(s["ticker"])
        for it in (s.get("items") or []) + (s.get("nodes") or []) + [s.get("from") or {}]:
            if isinstance(it, dict) and it.get("ticker"):
                tickers.add(it["ticker"])
    logos = {t: logo_file(t).as_uri() for t in tickers if logo_file(t)}
    channel = ROOT / "assets" / "channel.png"
    return {"script": script, "timing": tm, "mouth": [], "theme": theme, "logos": logos,
            "logo_bg": {t: logo_background(logo_file(t)) for t in logos},
            "channel": channel.as_uri() if channel.exists() else None}


def main():
    ep, theme = Path(sys.argv[1]).resolve(), sys.argv[2]
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else ep / "build" / "stills"
    out.mkdir(parents=True, exist_ok=True)
    show = silent_show(ep, theme)
    if "--times" in sys.argv:
        times = [float(x) for x in sys.argv[sys.argv.index("--times") + 1].split(",")]
    else:
        times = [0, 0.7, 1.5]
        for sc in show["timing"]["scenes"][1:]:
            times += [round(sc["start"] + 0.5, 2), round(sc["start"] + (sc["end"] - sc["start"]) * 0.7, 2)]
    write_json(out / f"{theme}_show.json", show)
    env = dict(os.environ, FRAMES_ONLY=",".join(f"{t:g}" for t in times))
    subprocess.run(["node", str(ROOT / "render" / "render.js"), str(out / f"{theme}_show.json"), str(out / f"{theme}.mp4")],
                   check=True, env=env)
    files = [out / f"{theme}_t{t:g}.jpg" for t in times]
    cols, tw, th = 6, 270, 480
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * th), "white")
    for k, f in enumerate(files):
        sheet.paste(Image.open(f).resize((tw, th)), ((k % cols) * tw, (k // cols) * th))
    sheet.save(out / f"{theme}_sheet.jpg", quality=85)
    print("sheet:", out / f"{theme}_sheet.jpg")


if __name__ == "__main__":
    main()
