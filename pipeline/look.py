"""Which look (render theme) an episode gets.

config.json {"look": "themed"} -> theme from the story pattern; {"look": "classic"} -> the old paper-cutout
engine with the host. A theme that fails to render falls back along fallbacks().
Design: docs/superpowers/specs/2026-12-10-themed-shorts-design.md
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "config.json"

PATTERN_THEME = {"mystery": "dossier", "twist": "popart", "domino": "newsdesk"}
DEFAULT_THEME = "newsdesk"
THEMES = ("dossier", "popart", "newsdesk", "classic")

# background tracks that fit each look (files in assets/music); empty or missing -> any track
THEME_MUSIC = {
    "dossier": ["Kevin MacLeod - If I Had a Chicken.mp3", "Dyalla - Bodega Cat (Loop).mp3"],
    "popart": ["Silent Partner - Sugar Zone.mp3", "Silent Partner - Spring In My Step.mp3", "Silent Partner - Summer Smile.mp3"],
    "newsdesk": ["Corbyn Kites - Orbit.mp3", "Dan Henig - Eternal Garden.mp3", "Silent Partner - Blue Skies.mp3"],
}


def read_config(path=CONFIG):
    path = Path(path)
    if not path.exists():
        return {"look": "themed"}
    return json.loads(path.read_text(encoding="utf-8"))


def pick_theme(script, config):
    if config.get("look") == "classic":
        return "classic"
    return PATTERN_THEME.get(script.get("pattern"), DEFAULT_THEME)


def fallbacks(theme):
    """Themes to try in order: the chosen one, then newsdesk, then classic."""
    if theme == "classic":
        return ["classic"]
    return [theme] + [t for t in (DEFAULT_THEME, "classic") if t != theme]
