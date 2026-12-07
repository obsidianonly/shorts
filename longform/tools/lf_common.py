"""Shared paths and helpers for the long-form pipeline. Imports the Shorts helpers read-only."""
import json
import random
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


AUDIO = (".mp3", ".wav", ".m4a", ".ogg")


def pick_music(script, long_dir=None, shared_dir=None):
    """Background track: script.json "music" (a file name in longform/music/ or assets/music/), else a random
    pick (seeded by the date) from longform/music/ (upbeat tracks chosen for the long videos), else assets/music/."""
    long_dir = long_dir or LONG / "music"
    shared_dir = shared_dir or ROOT / "assets" / "music"
    want = script.get("music")
    if want:
        for d in (long_dir, shared_dir):
            if (d / want).is_file():
                return d / want
        raise SystemExit(f"music track not found: {want} (put it in longform/music/)")
    for d in (long_dir, shared_dir):
        tracks = sorted(p for p in d.glob("*") if p.suffix.lower() in AUDIO) if d.is_dir() else []
        if tracks:
            return random.Random(script["date"]).choice(tracks)
    return None


def music_credit(track):
    """Credit line the track's licence requires (credits.json next to the track), or ''."""
    if not track:
        return ""
    f = Path(track).parent / "credits.json"
    return json.loads(f.read_text(encoding="utf-8")).get(Path(track).name, "") if f.exists() else ""
