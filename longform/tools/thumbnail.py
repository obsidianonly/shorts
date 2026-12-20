"""Render the YouTube thumbnail (1280x720 JPEG, <= 2 MB) for a long-form episode.

Usage: python longform/tools/thumbnail.py <episode_dir> [--out PATH]
Reads script.json "thumbnail" ({"text": [..], "mood", "logos": [..], "accent"}); if missing, derives a default
from the title. Page: longform/thumb/. Rendered with the lemo library's still.mjs (node Playwright, already
installed in L2); env LEMO_LIB (default ~/lemo-opuscar).
"""
import shutil
import subprocess
import sys
from pathlib import Path

from lf_common import LONG, ROOT, env, read_json, write_json

LIB = Path(env("LEMO_LIB", str(Path.home() / "lemo-opuscar")))
FONTS = [ROOT / "assets" / "fonts" / "Mitr-Medium.ttf", ROOT / "assets" / "fonts" / "Mitr-Bold.ttf"]
MAX_BYTES = 2 * 1024 * 1024
Z = "​"


def copy_logo(src, dst):
    """Copy a logo; an all-white logo (e.g. Apple, ASML) is recoloured near-black so it shows on the white tile."""
    from PIL import Image
    im = Image.open(src).convert("RGBA")
    px = [c for c in im.getdata() if c[3] > 128]
    lum = sum(0.3 * r + 0.59 * g + 0.11 * b for r, g, b, _ in px) / max(len(px), 1)
    if px and lum > 230:
        dark = Image.new("RGBA", im.size, (17, 17, 17, 255))
        dark.putalpha(im.getchannel("A"))
        dark.save(dst)
    else:
        shutil.copy(src, dst)


def logo_path(ep, t):
    for p in (ep / "film" / "logos" / f"{t}.png", ROOT / "assets" / "logos" / f"{t}.png"):
        if p.exists():
            return p
    return None


def default_spec(script, ep):
    title = script.get("title", "").replace(Z, "").strip()
    head = title.split("?")[0].strip()
    words = head.split()
    if len(words) >= 2:
        mid = len(words) // 2
        text = [" ".join(words[:mid]), " ".join(words[mid:])]
    else:
        text = [head[:14]] if head else ["หุ้นอเมริกา"]
    text = [t[:16] + ("?" if i == len(text) - 1 and "?" in title else "") for i, t in enumerate(text)]
    logos = [t for t in script.get("tags", []) if logo_path(ep, t)][:4]
    return {"text": text[:2], "mood": "worried", "logos": logos, "accent": "red"}


def build(ep, out):
    script = read_json(ep / "script.json")
    spec = dict(script.get("thumbnail") or default_spec(script, ep))
    spec["text"] = [t.replace(Z, "") for t in spec.get("text", [])]
    work = ep / "build" / "thumb_page"
    shutil.rmtree(work, ignore_errors=True)
    (work / "fonts").mkdir(parents=True)
    (work / "logos").mkdir()
    for f in (LONG / "thumb").iterdir():
        shutil.copy(f, work)
    shutil.copy(ROOT / "render" / "character.js", work)
    for f in FONTS:
        shutil.copy(f, work / "fonts")
    for t in spec.get("logos", []):
        if t.startswith("@"):
            continue  # built-in icon (domino layout)
        p = logo_path(ep, t)
        if p:
            copy_logo(p, work / "logos" / f"{t}.png")
        else:
            print(f"::warning::thumbnail logo {t} not found")
    if spec.get("layout") == "photo":
        bg = ep / spec.get("bg", "")
        if bg.is_file():
            shutil.copy(bg, work / "bg.jpg")
        else:
            print(f"::warning::thumbnail background {bg} not found")
    write_json(work / "spec.json", spec)
    shots = work / "shots"
    subprocess.run(["node", str(LIB / "core" / "render" / "still.mjs"), str(work), "0", "--size", "1280x720",
                    "--out", str(shots), "--prefix", "t_"], check=True, cwd=LIB)
    from PIL import Image
    im = Image.open(next(shots.glob("t_*.jpg"))).convert("RGB")
    out.parent.mkdir(parents=True, exist_ok=True)
    for q in (95, 90, 85, 80, 70, 60):
        im.save(out, "JPEG", quality=q, optimize=True)
        if out.stat().st_size <= MAX_BYTES:
            break
    print(f"thumbnail: {out} ({out.stat().st_size // 1024} KB)")
    return out


def main():
    a = sys.argv[1:]
    out = None
    if "--out" in a:
        i = a.index("--out")
        out = Path(a[i + 1]).resolve()
        del a[i:i + 2]
    ep = Path(a[0]).resolve()
    if not LIB.exists():
        raise SystemExit(f"lemo library not found at {LIB} (set LEMO_LIB)")
    build(ep, out or ep / "build" / "thumbnail.jpg")


if __name__ == "__main__":
    main()
