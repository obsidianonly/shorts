"""Render every episode in every themed look at a few times and check nothing breaks.

Usage: python3 pipeline/check_themes.py [theme ...]
For each episodes/*/script.json and theme: frame 0, 0.7 s, every scene's middle and the last frame must render
without a page error, and frame 0 must not be blank (at least 3 % edge pixels in the content zone).
Exits 1 on any failure. Stills go to /tmp/theme-check/.
"""
import os
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import EPISODES, ROOT, write_json  # noqa: E402
from preview_stills import silent_show  # noqa: E402

THEMES = ["newsdesk", "dossier", "popart"]
OUT = Path("/tmp/theme-check")


def busy_share(path):
    """Share of edge pixels in the content zone (y 300-1290): text, cards and logos make edges, an empty page does not."""
    im = Image.open(path).convert("L").crop((0, 300, 1080, 1290)).resize((270, 248))
    w, h = im.size
    px = im.load()
    edges = sum(1 for y in range(h - 1) for x in range(w - 1)
                if abs(px[x, y] - px[x + 1, y]) > 40 or abs(px[x, y] - px[x, y + 1]) > 40)
    return edges / (w * h)


def main():
    themes = sys.argv[1:] or THEMES
    eps = sorted(p.parent for p in EPISODES.glob("*/script.json"))
    OUT.mkdir(exist_ok=True)
    fails, n, t0 = [], 0, time.time()
    for ep in eps:
        for theme in themes:
            show = silent_show(ep, theme)
            sc = show["timing"]["scenes"]
            times = [0, 0.7] + [round((s["start"] + s["end"]) / 2, 2) for s in sc] + [round(show["timing"]["total"] - 0.05, 2)]
            sj = OUT / f"{ep.name}_{theme}.json"
            write_json(sj, show)
            env = dict(os.environ, FRAMES_ONLY=",".join(f"{t:g}" for t in times))
            r = subprocess.run(["node", str(ROOT / "render" / "render.js"), str(sj), str(OUT / f"{ep.name}_{theme}.mp4")],
                               env=env, capture_output=True, text=True)
            n += 1
            if r.returncode != 0:
                fails.append(f"{ep.name} {theme}: render failed: {(r.stderr or r.stdout).strip()[-300:]}")
                continue
            share = busy_share(OUT / f"{ep.name}_{theme}_t0.jpg")
            if share < 0.03:
                fails.append(f"{ep.name} {theme}: frame 0 looks empty ({share:.0%} busy)")
            print(f"ok {ep.name:28} {theme:9} frame0 busy {share:.0%}")
    print(f"{n} renders in {time.time() - t0:.0f} s")
    if fails:
        print("FAILURES:\n- " + "\n- ".join(fails))
        sys.exit(1)
    print("all themes OK")


if __name__ == "__main__":
    main()
