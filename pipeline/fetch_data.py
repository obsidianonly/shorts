"""Collect and cross-check US stock data for today's short. Runs in GitHub Actions after US close.

Output: episodes/<US date>/data.json
Pushing a change to this file on a non-main branch runs it once as a test.
Env: FINNHUB_API_KEY (needed for earnings/news/cross-check), SEC_USER_AGENT (optional), FORCE_DATE (YYYY-MM-DD, optional)
"""
import datetime as dt
import sys
import time
from zoneinfo import ZoneInfo

import pandas as pd
import pandas_market_calendars as mcal
import requests
import yfinance as yf

from common import EPISODES, LOGOS, MAG7, env, favorites, logo_file, recent_hook_tickers, sp500, thai_date, write_json

FINNHUB = env("FINNHUB_API_KEY")
SEC_UA = env("SEC_USER_AGENT", "hun-america-shorts-bot contact@example.com")
NOTES = []
HISTORICAL = False


def note(msg):
    print("NOTE:", msg)
    NOTES.append(msg)


def yf_sym(t):
    return t.replace(".", "-")


# ---------------- Finnhub ----------------
def fh(path, **params):
    if not FINNHUB:
        return None
    params["token"] = FINNHUB
    for attempt in range(4):
        try:
            r = requests.get(f"https://finnhub.io/api/v1/{path}", params=params, timeout=30)
            if r.status_code == 429:
                time.sleep(5 * (attempt + 1))
                continue
            r.raise_for_status()
            return r.json()
        except Exception as e:  # noqa: BLE001
            print("finnhub error", path, e)
            time.sleep(2)
    return None


def clean_news(items, limit=8):
    out, seen = [], set()
    for n in items or []:
        h = (n.get("headline") or "").strip()
        if not h or h.lower() in seen:
            continue
        seen.add(h.lower())
        out.append({
            "headline": h,
            "summary": (n.get("summary") or "")[:600],
            "source": n.get("source"),
            "url": n.get("url"),
            "time": dt.datetime.fromtimestamp(n.get("datetime", 0), dt.timezone.utc).isoformat() if n.get("datetime") else None,
        })
        if len(out) >= limit:
            break
    return out


# ---------------- SEC ----------------
_sec_cache = {}


def sec_quarter_value(cik, end_date, tags):
    """Quarterly (~3 month) value from SEC companyfacts whose period ends on end_date."""
    if not cik:
        return None
    cik = int(cik)
    if cik not in _sec_cache:
        try:
            r = requests.get(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json", headers={"User-Agent": SEC_UA}, timeout=40)
            r.raise_for_status()
            _sec_cache[cik] = r.json()
        except Exception as e:  # noqa: BLE001
            print("sec error", e)
            _sec_cache[cik] = None
    facts = _sec_cache[cik]
    if not facts:
        return None
    gaap = facts.get("facts", {}).get("us-gaap", {})
    for tag in tags:
        for unit, rows in gaap.get(tag, {}).get("units", {}).items():
            for r in rows:
                if r.get("end") != end_date or not r.get("start"):
                    continue
                days = (dt.date.fromisoformat(r["end"]) - dt.date.fromisoformat(r["start"])).days
                if 80 <= days <= 100:
                    return r["val"]
    return None


REV_TAGS = ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "SalesRevenueNet", "RevenuesNetOfInterestExpense"]


# ---------------- logos ----------------
def ensure_logo(t):
    if logo_file(t):
        return True
    for url in [f"https://raw.githubusercontent.com/nvstly/icons/main/ticker_icons/{t.replace('.', '')}.png",
                f"https://images.financialmodelingprep.com/symbol/{yf_sym(t)}.png",
                f"https://financialmodelingprep.com/image-stock/{yf_sym(t)}.png"]:
        try:
            r = requests.get(url, timeout=20)
            if r.status_code == 200 and r.headers.get("content-type", "").startswith("image") and len(r.content) > 500:
                LOGOS.mkdir(parents=True, exist_ok=True)
                (LOGOS / f"{t}.png").write_bytes(r.content)
                note(f"downloaded new logo for {t}")
                return True
        except Exception:  # noqa: BLE001
            pass
    return False


# ---------------- prices ----------------
def bulk_prices(tickers, period):
    df = yf.download([yf_sym(t) for t in tickers], period=period, interval="1d", auto_adjust=False, progress=False, threads=True, group_by="column")
    out = []
    for field in ("Close", "Volume"):
        x = df[field].copy()
        x.columns = [c.replace("-", ".") if c.replace("-", ".") in tickers else c for c in x.columns]
        x.index = pd.to_datetime(x.index).date
        out.append(x)
    return out


def bulk_closes(tickers, period):
    return bulk_prices(tickers, period)[0]


_sec_map = None


def sec_cik(t):
    """CIK for tickers outside the S&P 500 list (foreign filers have none)."""
    global _sec_map
    if _sec_map is None:
        try:
            r = requests.get("https://www.sec.gov/files/company_tickers.json", headers={"User-Agent": SEC_UA}, timeout=30)
            _sec_map = {v["ticker"].upper(): str(v["cik_str"]) for v in r.json().values()}
        except Exception:  # noqa: BLE001
            _sec_map = {}
    return _sec_map.get(t.replace(".", "-"), "")


def add_favorites_to_meta(meta):
    """Stocks Thai investors follow that are not in the S&P 500 join the universe."""
    for t, name in favorites().items():
        if t in meta:
            continue
        sector = ""
        if not name:
            try:
                info = yf.Ticker(yf_sym(t)).info
                name = info.get("shortName") or info.get("longName") or t
                sector = info.get("sector") or ""
            except Exception:  # noqa: BLE001
                name = t
        meta[t] = {"name": name, "sector": sector or "Other", "cik": sec_cik(t)}


def interest_scores(tickers, closes, vols, d, meta, earn_syms, fav):
    """Pick the story by 'something really happened' x 'people care', not by raw % move alone.

    score = |% move| x sqrt(relative volume)            (did something unusual happen?)
            x (1 + 0.6 x dollar-volume percentile)       (how much attention does it get?)
            + 6 if it reported earnings                  (lots to tell)
            x 1.6 if on the favorites list (data/favorites.csv)
            x 0.15 if featured in the last 5 episodes    (no repeats)
            x 0.15 if Mag 7 and 2 Mag 7 episodes already this week, unless earnings or |move| >= 5%
    """
    recent = recent_hook_tickers(DATE, 5)
    recent_set = {t for _, t in recent if t}
    week_start = (dt.date.fromisoformat(DATE) - dt.timedelta(days=dt.date.fromisoformat(DATE).weekday())).isoformat()
    mag7_this_week = sum(1 for dd, t in recent_hook_tickers(DATE, 7) if t in MAG7 and dd >= week_start)
    rows = []
    for t in tickers:
        if t not in closes.columns:
            continue
        c = closes[t].dropna()
        if d not in c.index:
            continue
        i = list(c.index).index(d)
        if i == 0:
            continue
        pct = float((c.iloc[i] / c.iloc[i - 1] - 1) * 100)
        v = vols[t].dropna() if t in vols.columns else pd.Series(dtype=float)
        vol = float(v.loc[d]) if d in v.index else 0.0
        hist = v[v.index < d].tail(20)
        relvol = vol / float(hist.mean()) if len(hist) >= 5 and hist.mean() > 0 else 1.0
        rows.append({"ticker": t, "pct": pct, "relvol": relvol, "dollar_vol": vol * float(c.iloc[i])})
    if not rows:
        return []
    ranked = sorted(rows, key=lambda r: r["dollar_vol"])
    for k, r in enumerate(ranked):
        r["dv_pctile"] = k / max(1, len(ranked) - 1)
    for r in rows:
        t = r["ticker"]
        rv = min(max(r["relvol"], 0.5), 5.0)
        sc = abs(r["pct"]) * rv ** 0.5 * (1 + 0.6 * r["dv_pctile"])
        why = []
        if t in earn_syms:
            sc += 6
            why.append("earnings")
        if t in fav:
            sc *= 1.6
            why.append("favorite")
        if t in recent_set:
            sc *= 0.15
            why.append("recently featured")
        if t in MAG7 and mag7_this_week >= 2 and t not in earn_syms and abs(r["pct"]) < 5:
            sc *= 0.15
            why.append("mag7 weekly cap")
        r.update({"score": round(sc, 3), "why": why, "name": meta.get(t, {}).get("name", t)})
    return sorted(rows, key=lambda r: -r["score"])


def market_cap(t):
    try:
        return float(yf.Ticker(yf_sym(t)).fast_info["market_cap"] or 0)
    except Exception:  # noqa: BLE001
        return 0.0


def fundamentals(t, meta):
    tk = yf.Ticker(yf_sym(t))
    out = {"ticker": t, "name": meta["name"], "sector": meta["sector"]}
    try:
        fi = tk.fast_info
        out["price"] = round(float(fi["last_price"]), 2)
        out["market_cap_usd"] = float(fi["market_cap"])
    except Exception:  # noqa: BLE001
        pass
    try:
        info = tk.info
        for k in ["trailingPE", "forwardPE", "dividendYield", "fiftyTwoWeekHigh", "fiftyTwoWeekLow", "longBusinessSummary"]:
            if info.get(k) is not None:
                out[k] = info[k] if k != "longBusinessSummary" else info[k][:500]
    except Exception:  # noqa: BLE001
        pass
    # quarterly statements, oldest -> newest
    try:
        q = tk.quarterly_income_stmt
        cols = sorted(q.columns)[-5:]
        rows = {}
        for label, key in [("Total Revenue", "revenue"), ("Net Income", "net_income"), ("Diluted EPS", "eps_diluted")]:
            if label in q.index:
                rows[key] = [None if pd.isna(q.loc[label, c]) else float(q.loc[label, c]) for c in cols]
        out["quarters"] = {"period_end": [c.date().isoformat() for c in cols], **rows}
        # cross-check latest available quarter revenue with SEC
        if "revenue" in rows and rows["revenue"][-1]:
            end = cols[-1].date().isoformat()
            sec = sec_quarter_value(meta.get("cik"), end, REV_TAGS)
            yv = rows["revenue"][-1]
            if sec is None:
                out["quarters"]["revenue_check"] = "sec_not_found"
            else:
                diff = abs(sec - yv) / max(abs(sec), 1)
                out["quarters"]["revenue_check"] = "ok" if diff <= 0.02 else f"MISMATCH {diff:.1%}"
                out["quarters"]["revenue_sec_latest"] = sec
    except Exception as e:  # noqa: BLE001
        print("statements error", t, e)
    return out


def verify_candidate(t, meta, pct_yf, earn=None):
    """Return candidate dict if it passes all checks, else None."""
    if not ensure_logo(t):
        note(f"skip {t}: no logo")
        return None
    c = {"ticker": t, "reason": "earnings" if earn else "mover", "change_pct": round(pct_yf, 2) if pct_yf is not None else None}
    checks = {}
    q = fh("quote", symbol=t) if not HISTORICAL else None  # Finnhub quote only knows the latest session
    if HISTORICAL:
        checks["price_change"] = "single_source (past date: Yahoo only)"
    elif q and q.get("dp") is not None and pct_yf is not None:
        if abs(q["dp"] - pct_yf) > 0.3:
            note(f"skip {t}: price change mismatch yf {pct_yf:.2f} vs finnhub {q['dp']:.2f}")
            return None
        checks["price_change"] = "ok (yahoo+finnhub)"
    elif FINNHUB:
        checks["price_change"] = "finnhub_unavailable"
    c.update(fundamentals(t, meta))
    rc = c.get("quarters", {}).get("revenue_check", "")
    if rc.startswith("MISMATCH"):
        note(f"skip {t}: revenue {rc}")
        return None
    checks["quarterly_revenue"] = rc or "n/a"
    if earn:
        e = {k: earn.get(k) for k in ["date", "hour", "quarter", "year", "epsActual", "epsEstimate", "revenueActual", "revenueEstimate"]}
        # second source for EPS: yahoo earnings dates
        try:
            ed = yf.Ticker(yf_sym(t)).get_earnings_dates(limit=6)
            ed.index = pd.to_datetime(ed.index).date
            rep = None
            for d0, row in ed.iterrows():
                if abs((d0 - dt.date.fromisoformat(earn["date"])).days) <= 1 and not pd.isna(row.get("Reported EPS")):
                    rep = float(row["Reported EPS"])
            if rep is not None and earn.get("epsActual") is not None:
                ok = abs(rep - earn["epsActual"]) <= max(0.02, abs(rep) * 0.03)
                if not ok:
                    note(f"skip {t}: EPS mismatch finnhub {earn['epsActual']} vs yahoo {rep}")
                    return None
                checks["eps"] = "ok (finnhub+yahoo)"
            else:
                checks["eps"] = "single_source"
        except Exception as ex:  # noqa: BLE001
            print("earnings dates error", ex)
            checks["eps"] = "single_source"
        c["earnings"] = e
    c["checks"] = checks
    today = dt.date.fromisoformat(DATE)
    c["news"] = clean_news(fh("company-news", symbol=t, **{"from": (today - dt.timedelta(days=3)).isoformat(), "to": today.isoformat()}), 12)
    rec = fh("stock/recommendation", symbol=t)
    if rec:
        c["analyst_recommendations"] = rec[:2]  # latest months: strongBuy/buy/hold/sell/strongSell counts
    return c


def daily_pct(closes, t, d):
    if t not in closes.columns:
        return None
    s = closes[t].dropna()
    if d not in s.index:
        return None
    i = list(s.index).index(d)
    if i == 0:
        return None
    return float((s.iloc[i] / s.iloc[i - 1] - 1) * 100)


def main():
    global DATE
    ny = dt.datetime.now(ZoneInfo("America/New_York"))
    d = dt.date.fromisoformat(env("FORCE_DATE")) if env("FORCE_DATE") else ny.date()
    DATE = d.isoformat()
    preview = bool(env("PREVIEW"))
    if not preview and (EPISODES / DATE / "script.json").exists():
        print(f"episode {DATE} already has a script - not touching its data")
        return
    meta = sp500()
    tickers = list(meta)
    nyse = mcal.get_calendar("NYSE")
    sched = nyse.schedule(start_date=d - dt.timedelta(days=20), end_date=d + dt.timedelta(days=10))
    tdays = [x.date() for x in sched.index]
    global HISTORICAL
    today_ny = ny.date()
    latest_session = max(x for x in tdays if x <= today_ny)
    HISTORICAL = d < latest_session  # backfill of an older date: no live cross-checks possible
    if HISTORICAL:
        note(f"{DATE} is older than the latest session {latest_session}: price change from Yahoo only")
    if d in tdays:
        day_type = "trading"
    elif d.weekday() == 5:
        day_type = "saturday"
    elif d.weekday() == 6:
        day_type = "sunday"
    else:
        day_type = "holiday"
    out = {"date": DATE, "date_th": thai_date(d), "day_type": day_type, "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
           "finnhub_available": bool(FINNHUB)}
    if not FINNHUB:
        note("FINNHUB_API_KEY missing: no earnings calendar, news or price cross-check")

    idx = bulk_closes(["SPY", "QQQ", "DIA"], "15d")
    past = [x for x in tdays if x <= d]
    # weekly base = last close before the Monday of the latest trading week (handles short holiday weeks)
    week_monday = past[-1] - dt.timedelta(days=past[-1].weekday())
    week_base = [x for x in past if x < week_monday][-1]
    out["indexes"] = {}
    for t in ["SPY", "QQQ", "DIA"]:
        s = idx[t].dropna()
        out["indexes"][t] = {"last_close": round(float(s.iloc[-1]), 2), "last_date": s.index[-1].isoformat(),
                             "day_change_pct": round(float((s.iloc[-1] / s.iloc[-2] - 1) * 100), 2)}
        if week_base in s.index:
            out["indexes"][t]["week_change_pct"] = round(float((s.iloc[-1] / s.loc[week_base] - 1) * 100), 2)

    if day_type == "trading":
        fav = favorites()
        add_favorites_to_meta(meta)
        universe = [t for t in meta if t not in ("GOOG", "FOX", "NWS")]  # skip duplicate share classes
        closes, vols = bulk_prices(universe, "2mo")
        if d not in closes.index:
            print("ERROR: today's prices not available yet")
            sys.exit(1)
        pcts = {t: daily_pct(closes, t, d) for t in universe}
        pcts = {t: v for t, v in pcts.items() if v is not None}
        movers = sorted(pcts, key=lambda t: -abs(pcts[t]))[:10]
        out["top_movers"] = [{"ticker": t, "name": meta[t]["name"], "change_pct": round(pcts[t], 2)} for t in movers]
        prev = past[-2]
        cal = fh("calendar/earnings", **{"from": prev.isoformat(), "to": d.isoformat()}) or {}
        earn = {}
        for e in cal.get("earningsCalendar", []):
            s = e.get("symbol")
            if s not in meta or e.get("epsActual") is None:
                continue
            reacted_today = (e["date"] == DATE and e.get("hour") in ("bmo", "dmh", "")) or (e["date"] == prev.isoformat() and e.get("hour") == "amc")
            after_close_today = e["date"] == DATE and e.get("hour") == "amc"
            if reacted_today or after_close_today:
                e["_timing"] = "after_close_today" if after_close_today else "price_reacted_today"
                earn[s] = e
        scored = interest_scores(universe, closes, vols, d, meta, set(earn), fav)
        out["selection"] = [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in r.items()} for r in scored[:12]]
        out["earnings_today"] = [{"ticker": t, "name": meta[t]["name"], "timing": e["_timing"]} for t, e in earn.items()][:15]
        chosen = []
        for r in scored[:15]:
            if len(chosen) >= 2:
                break
            t = r["ticker"]
            c = verify_candidate(t, meta[t], pcts.get(t), earn=earn.get(t))
            if c:
                c["selection_score"] = r["score"]
                c["selection_reason"] = r["why"]
                c["relative_volume"] = round(r["relvol"], 2)
                if t in earn:
                    c["earnings_timing"] = earn[t]["_timing"]
                chosen.append(c)
        if not chosen:
            print("ERROR: no candidate passed verification")
            sys.exit(1)
        for c in chosen:  # how did similar companies move today? (sector-wide vs company-specific)
            peers = [p for p in (fh("stock/peers", symbol=c["ticker"]) or []) if p != c["ticker"] and p in pcts][:6]
            c["peers_today"] = [{"ticker": p, "name": meta[p]["name"], "change_pct": round(pcts[p], 2)} for p in peers]
            sector = [pcts[t] for t in pcts if meta[c["ticker"]]["sector"] != "Other" and meta[t]["sector"] == meta[c["ticker"]]["sector"]]
            if sector:
                c["sector_avg_change_pct"] = round(sum(sector) / len(sector), 2)
        out["primary"], out["backups"] = chosen[0], chosen[1:]

    elif day_type == "saturday":
        closes = bulk_closes(tickers, "20d")
        last, base = past[-1], week_base
        wk = {}
        for t in tickers:
            if t in closes.columns:
                s = closes[t].dropna()
                if last in s.index and base in s.index:
                    wk[t] = float((s.loc[last] / s.loc[base] - 1) * 100)
        def pick(order):
            res = []
            for t in order:
                if len(res) >= 5:
                    break
                if not ensure_logo(t):
                    continue
                q = fh("quote", symbol=t)
                if q and q.get("c") and abs(q["c"] / closes[t].dropna().loc[last] - 1) > 0.005:
                    note(f"skip {t}: close mismatch")
                    continue
                res.append({"ticker": t, "name": meta[t]["name"], "week_change_pct": round(wk[t], 2)})
            return res
        out["week"] = {"from_close": base.isoformat(), "to_close": last.isoformat(),
                       "gainers": pick(sorted(wk, key=lambda t: -wk[t])), "losers": pick(sorted(wk, key=lambda t: wk[t]))}
        out["market_news"] = clean_news(fh("news", category="general"), 10)

    elif day_type == "sunday":
        nxt = [x for x in tdays if x > d][:5]
        cal = fh("calendar/earnings", **{"from": nxt[0].isoformat(), "to": nxt[-1].isoformat()}) or {}
        ups = [e for e in cal.get("earningsCalendar", []) if e.get("symbol") in meta]
        for e in ups[:40]:
            e["_mcap"] = market_cap(e["symbol"])
        ups = sorted(ups[:40], key=lambda e: -e.get("_mcap", 0))
        out["upcoming_earnings"] = [{"ticker": e["symbol"], "name": meta[e["symbol"]]["name"], "date": e["date"], "hour": e.get("hour"),
                                     "eps_estimate": e.get("epsEstimate"), "market_cap_usd": e.get("_mcap")}
                                    for e in ups if ensure_logo(e["symbol"])][:8]
        out["next_week_trading_days"] = [x.isoformat() for x in nxt]
        out["market_news"] = clean_news(fh("news", category="general"), 10)

    else:  # weekday market holiday
        out["market_news"] = clean_news(fh("news", category="general"), 12)
        out["note"] = "US market closed today (holiday)"

    out["notes"] = NOTES
    path = EPISODES / (f"_preview_{DATE}" if preview else DATE) / "data.json"
    write_json(path, out)
    print("wrote", path)


if __name__ == "__main__":
    main()
