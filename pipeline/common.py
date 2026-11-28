import csv
import datetime as dt
import json
import os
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
