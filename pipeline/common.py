import csv
import datetime as dt
import json
import os
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
LOGOS = ROOT / "assets" / "logos"

TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]


def thai_date(d: dt.date) -> str:
    return f"{d.day} {TH_MONTHS[d.month - 1]} {d.year + 543}"


def logo_file(ticker: str):
    p = LOGOS / f"{ticker}.png"
    return p if p.exists() else None


def sp500():
    """{ticker: {name, sector, cik}}"""
    out = {}
    with open(ROOT / "data" / "sp500.csv", newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            out[r["Symbol"]] = {"name": r["Security"], "sector": r["GICS Sector"], "cik": r.get("CIK", "")}
    return out


AUDIO = (".mp3", ".wav", ".m4a", ".ogg")


def pick_music(script, folder=None, theme=None):
    """The background track for an episode: a seeded (by date) random pick from assets/music, or None.
    With a theme, pick among the tracks look.THEME_MUSIC lists for it (when any of them exist)."""
    folder = folder or ROOT / "assets" / "music"
    music = sorted(p for p in folder.glob("*") if p.suffix.lower() in AUDIO)
    if theme:
        from look import THEME_MUSIC
        fits = [p for p in music if p.name in THEME_MUSIC.get(theme, [])]
        music = fits or music
    return random.Random(script.get("date", "")).choice(music) if music else None


def music_credit(track):
    """Credit line the track's licence requires (credits.json next to it), or ''."""
    if not track:
        return ""
    f = Path(track).parent / "credits.json"
    return json.loads(f.read_text(encoding="utf-8")).get(Path(track).name, "") if f.exists() else ""


def read_json(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def write_json(p, obj):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)


def env(name, default=None):
    v = os.environ.get(name)
    return v if v else default


MAG7 = {"AAPL", "MSFT", "GOOGL", "GOOG", "AMZN", "NVDA", "META", "TSLA"}


def favorites():
    """Owner's list of stocks Thai investors follow: {ticker: name}. Edit data/favorites.csv to change it."""
    out = {}
    with open(ROOT / "data" / "favorites.csv", newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            t = (r.get("Symbol") or "").strip().upper()
            if t:
                out[t] = (r.get("Name") or "").strip()
    return out


def recent_hook_tickers(before_date, n_episodes=7):
    """Tickers featured in the hook of the last n episodes before before_date (YYYY-MM-DD), newest first."""
    res = []
    for d in sorted([p.name for p in EPISODES.glob("20*") if p.name < before_date], reverse=True)[:n_episodes]:
        f = EPISODES / d / "script.json"
        if f.exists():
            try:
                hook = read_json(f)["scenes"][0]
                res.append((d, hook.get("ticker")))
            except Exception:  # noqa: BLE001
                pass
    return res
