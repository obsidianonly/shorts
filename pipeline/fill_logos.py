"""Download logos for any S&P 500 ticker missing from assets/logos (run by the '0 - Fill missing logos' workflow)."""
import io

import requests
from PIL import Image

from common import LOGOS, favorites, sp500

SOURCES = [
    "https://raw.githubusercontent.com/nvstly/icons/main/ticker_icons/{plain}.png",
    "https://images.financialmodelingprep.com/symbol/{dash}.png",
    "https://financialmodelingprep.com/image-stock/{dash}.png",
    "https://assets.parqet.com/logos/symbol/{dash}?format=png",
]

missing = [t for t in list(sp500()) + list(favorites()) if not (LOGOS / f"{t}.png").exists()]
print("missing:", len(missing))
still = []
for t in missing:
    ok = False
    for src in SOURCES:
        url = src.format(plain=t.replace(".", ""), dash=t.replace(".", "-"))
        try:
            r = requests.get(url, timeout=20)
            if r.status_code != 200 or len(r.content) < 500:
                continue
            im = Image.open(io.BytesIO(r.content)).convert("RGBA")
            if im.width < 40:
                continue
            im.thumbnail((256, 256))
            im.save(LOGOS / f"{t}.png")
            ok = True
            print("ok", t, url)
            break
        except Exception:  # noqa: BLE001
            continue
    if not ok:
        still.append(t)
print("still missing:", still)
