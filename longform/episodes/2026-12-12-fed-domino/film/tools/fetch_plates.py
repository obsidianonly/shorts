"""Fetch the film's imagery plates from the Microsoft Planetary Computer data API (no account) as Web Mercator tile
mosaics, so every plate is georeferenced exactly by its tile bounds. Writes plates/<name>_c.jpg (true colour),
plates/<name>_g.jpg (the analyst's grade, STYLE §2) and plates/plates.json (bounds in mercator units 0..1).
Sources: USGS NAIP (public domain), Copernicus Sentinel-2 L2A (free, credit), NASA MODIS MOD09A1 (public domain).
Usage: python3 tools/fetch_plates.py [name ...]   (run from the film folder; cached tiles in tools/cache/)
"""
import io, json, math, sys, time, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

API = "https://planetarycomputer.microsoft.com/api/data/v1"
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "plates"
CACHE = HERE / "cache"

SRC = {
    "modis": {"collections": ["modis-09A1-061"], "interval": ["2025-06-10", "2025-06-17"], "extra": [],
              "q": "collection=modis-09A1-061&assets=sur_refl_b01&assets=sur_refl_b04&assets=sur_refl_b03&rescale=0,3000&nodata=-28672",
              "credit": "NASA MODIS MOD09A1 (June 2025)"},
    "s2": {"collections": ["sentinel-2-l2a"], "interval": ["2025-05-01", "2025-09-30"],
           "extra": [{"op": "<=", "args": [{"property": "eo:cloud_cover"}, 3]}],
           "q": "collection=sentinel-2-l2a&assets=visual&asset_bidx=visual%7C1%2C2%2C3&nodata=0",
           "credit": "Contains modified Copernicus Sentinel data 2025"},
    "naip": {"collections": ["naip"], "interval": ["2022-01-01", "2025-12-31"], "extra": [],
             "q": "collection=naip&assets=image&asset_bidx=image%7C1%2C2%2C3",
             "credit": "USGS NAIP"},
}
# name: (source, zoom, lon, lat, half-width deg lon, half-height deg lat)
PLATES = {
    "usa":        ("modis", 5, -96.0, 38.0, 30.0, 14.0),
    "dc_wide":    ("s2",    9, -77.04, 38.90, 2.1, 1.6),
    "phx_wide":   ("s2",    9, -111.90, 33.40, 2.1, 1.6),
    "sv_wide":    ("s2",    9, -121.90, 37.40, 2.1, 1.6),
    "ny_wide":    ("s2",    9, -74.00, 40.70, 2.1, 1.6),
    "dc_region":  ("s2",   10, -77.04, 38.90, 0.55, 0.40),
    "dc_city":    ("naip", 14, -77.040, 38.895, 0.030, 0.022),
    "dc_detail":  ("naip", 17, -77.0457, 38.8929, 0.0045, 0.0032),
    "phx_region": ("s2",   10, -111.85, 33.38, 0.60, 0.40),
    "phx_city":   ("naip", 14, -111.595, 33.220, 0.032, 0.026),
    "phx_detail": ("naip", 17, -111.5935, 33.2150, 0.0045, 0.0035),
    "sv_region":  ("s2",   10, -122.02, 37.45, 0.55, 0.40),
    "sv_city":    ("naip", 14, -121.970, 37.405, 0.032, 0.025),
    "sv_detail":  ("naip", 17, -121.9765, 37.4115, 0.0045, 0.0035),
    "ny_region":  ("s2",   10, -74.00, 40.72, 0.55, 0.40),
    "ny_city":    ("naip", 14, -74.005, 40.715, 0.032, 0.024),
    "ny_detail":  ("naip", 17, -74.0090, 40.7065, 0.0045, 0.0034),
}


def merc(lon, lat):
    x = (lon + 180) / 360
    s = math.sin(math.radians(lat))
    y = 0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)
    return x, y


def get(url, data=None, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None,
                                         headers={"Content-Type": "application/json"} if data else {})
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            print("  retry", k + 1, e)
            time.sleep(5 * (k + 1))
    raise SystemExit(f"failed: {url}")


SEARCH = {}


def search_id(src):
    if src not in SEARCH:
        s = SRC[src]
        body = {"collections": s["collections"], "filter-lang": "cql2-json",
                "filter": {"op": "and", "args": [
                    {"op": "anyinteracts", "args": [{"property": "datetime"}, {"interval": s["interval"]}]}] + s["extra"]},
                "sortby": [{"field": "datetime", "direction": "desc"}]}
        SEARCH[src] = json.loads(get(f"{API}/mosaic/register", body))["searchid"]
        print("search", src, SEARCH[src])
    return SEARCH[src]


def grade(rgb):
    """The analyst's grade: luminance with local contrast, a shoulder below white, toned blue-black -> cool silver."""
    a = rgb.astype(np.float32) / 255
    lum = 0.30 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]
    blur = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18)), np.float32) / 255
    lum = np.clip(lum + 0.6 * (lum - blur), 0, 1)                         # local contrast / clarity
    lum = 0.03 + 0.62 * (1 - np.exp(-2.2 * lum)) / (1 - math.exp(-2.2))   # shoulder: tops out near 65 % grey
    lo, hi = np.array([7, 11, 14], np.float32) / 255, np.array([161, 167, 169], np.float32) / 255
    t = ((lum - 0.03) / 0.62)[..., None]
    out = lo + (hi - lo) * t
    out = out * 0.8 + a * lum[..., None] / np.maximum(a.mean(-1, keepdims=True), 1e-3) * 0.2 * 0.62  # a fifth of the chroma
    return (np.clip(out, 0, 1) * 255).astype(np.uint8)


def fetch(name):
    src, z, lon, lat, hw, hh = PLATES[name]
    n = 2 ** z
    x0, y0 = merc(lon - hw, lat + hh)
    x1, y1 = merc(lon + hw, lat - hh)
    tx0, tx1, ty0, ty1 = int(x0 * n), int(x1 * n), int(y0 * n), int(y1 * n)
    sid = search_id(src)
    W = Image.new("RGB", ((tx1 - tx0 + 1) * 512, (ty1 - ty0 + 1) * 512))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            c = CACHE / f"{src}_{z}_{tx}_{ty}.png"
            if not c.exists():
                c.parent.mkdir(parents=True, exist_ok=True)
                c.write_bytes(get(f"{API}/mosaic/{sid}/tiles/WebMercatorQuad/{z}/{tx}/{ty}@2x.png?{SRC[src]['q']}"))
            W.paste(Image.open(c).convert("RGB"), ((tx - tx0) * 512, (ty - ty0) * 512))
    OUT.mkdir(exist_ok=True)
    W.save(OUT / f"{name}_c.jpg", quality=86)
    Image.fromarray(grade(np.asarray(W))).save(OUT / f"{name}_g.jpg", quality=86)
    meta = json.loads((OUT / "plates.json").read_text()) if (OUT / "plates.json").exists() else {}
    meta[name] = {"x0": tx0 / n, "y0": ty0 / n, "x1": (tx1 + 1) / n, "y1": (ty1 + 1) / n, "w": W.width, "h": W.height,
                  "source": SRC[src]["credit"], "zoom": z, "search": SRC[src]["collections"][0],
                  "interval": SRC[src]["interval"]}
    (OUT / "plates.json").write_text(json.dumps(meta, indent=1))
    print(name, W.size)


if __name__ == "__main__":
    for nm in (sys.argv[1:] or PLATES):
        fetch(nm)
