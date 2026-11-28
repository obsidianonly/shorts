"""Write episodes/<date>/ที่มา.md: a Thai, human-readable record of where every on-screen number and claim came from.

Usage: python pipeline/sources_report.py episodes/2026-11-27
"""
import sys
from pathlib import Path

from common import read_json

CHECK_TH = {
    "ok (yahoo+finnhub)": "✅ ตรงกัน 2 แหล่ง (Yahoo Finance + Finnhub)",
    "ok (finnhub+yahoo)": "✅ ตรงกัน 2 แหล่ง (Finnhub + Yahoo Finance)",
    "ok": "✅ ตรงกัน 2 แหล่ง (Yahoo Finance + SEC)",
    "sec_not_found": "⚠️ แหล่งเดียว (Yahoo Finance) เพราะ SEC ยังไม่มีตัวเลขไตรมาสนี้",
    "single_source": "⚠️ แหล่งเดียว (Finnhub)",
    "finnhub_unavailable": "⚠️ แหล่งเดียว (Yahoo Finance)",
    "n/a": "ไม่มีข้อมูล",
}
CHECK_NAME = {"price_change": "% ราคาขึ้น/ลงวันนี้", "quarterly_revenue": "รายได้รายไตรมาส", "eps": "กำไรต่อหุ้น (EPS) ที่ประกาศ"}


def scene_lines(sc):
    t = sc.get("type")
    out = []
    if t == "hook" and sc.get("change_pct") is not None:
        out.append(f"{sc.get('ticker')} {sc['change_pct']:+.2f}%")
    for it in sc.get("items", []) or []:
        out.append(" ".join(str(x) for x in [it.get("ticker", ""), it.get("label", ""), it.get("value", ""), it.get("sub", "")] if x))
    if t == "bars":
        out.append(", ".join(f"{l}: {v}" for l, v in zip(sc.get("labels", []), sc.get("values", []))) + f" ({sc.get('unit', '')})")
    return out


def main():
    ep = Path(sys.argv[1])
    s = read_json(ep / "script.json")
    d = read_json(ep / "data.json") if (ep / "data.json").exists() else {}
    L = [f"# ที่มาของข้อมูล: {s.get('date_th', s.get('date'))}", "", f"**คลิป:** {s.get('title', '')}", ""]
    yt = ep / "youtube.json"
    if yt.exists():
        L += [f"**ลิงก์ YouTube:** {read_json(yt)['url']}", ""]

    L += ["## 1. ตัวเลขที่ขึ้นบนจอ", ""]
    for i, sc in enumerate(s.get("scenes", []), 1):
        lines = scene_lines(sc)
        if lines:
            L.append(f"- **ฉาก {i} ({sc['type']})**")
            L += [f"  - {x}" for x in lines]
    L.append("")

    L += ["## 2. ผลตรวจตัวเลขซ้ำ (จากไฟล์ data.json)", ""]
    cands = [d["primary"]] + d.get("backups", []) if d.get("primary") else []
    used = {sc.get("ticker") for sc in s.get("scenes", [])}
    for c in cands:
        if c["ticker"] not in used:
            continue
        L += [f"**{c['ticker']} ({c.get('name', '')})**", "", "| ข้อมูล | ผลตรวจ |", "|---|---|"]
        for k, v in (c.get("checks") or {}).items():
            L.append(f"| {CHECK_NAME.get(k, k)} | {CHECK_TH.get(v, v)} |")
        L.append("")
    if d.get("day_type") == "saturday":
        w = d.get("week", {})
        L += [f"- % เปลี่ยนแปลงรายสัปดาห์: ราคาปิด {w.get('from_close')} เทียบ {w.get('to_close')} จาก Yahoo Finance",
              "- ราคาปิดล่าสุดตรวจซ้ำกับ Finnhub (ต่างกันไม่เกิน 0.5%)" if d.get("finnhub_available")
              else "- ⚠️ วันนั้นยังไม่ได้ตรวจซ้ำกับ Finnhub (ยังไม่ได้ใส่รหัส Finnhub)", ""]
    if d.get("indexes"):
        L += ["- ดัชนี SPY / QQQ / DIA: Yahoo Finance", ""]
    for n in d.get("notes", []):
        L.append(f"- หมายเหตุระบบ: {n}")
    L.append("")

    L += ["## 3. ข่าวและบทวิเคราะห์ที่ใช้เล่าเหตุผล", ""]
    for src in s.get("sources", []):
        L.append(f"- **{src.get('name', '')}**: [{src.get('title', src.get('url'))}]({src.get('url')})")
    if not s.get("sources"):
        L.append("- (ไม่มี)")
    L += ["", "## 4. แหล่งข้อมูลตัวเลขทั้งหมด", "",
          "- Yahoo Finance: ราคาหุ้น งบการเงินรายไตรมาส",
          "- Finnhub: ปฏิทินประกาศงบ EPS ข่าวบริษัท มุมมองนักวิเคราะห์ (ใช้ตรวจราคาซ้ำ)",
          "- SEC EDGAR (หน่วยงานกำกับตลาดหุ้นสหรัฐฯ): ตัวเลขรายได้จากงบที่ยื่นทางการ (ใช้ตรวจซ้ำ)", ""]
    (ep / "ที่มา.md").write_text("\n".join(L), encoding="utf-8")
    print("wrote", ep / "ที่มา.md")


if __name__ == "__main__":
    main()
