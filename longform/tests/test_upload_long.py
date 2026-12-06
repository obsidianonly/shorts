import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from upload_long import build_body  # noqa: E402

S = {"title": "ก" * 120, "description": "เรื่องย่อ", "tags": ["หุ้นอเมริกา", "Nvidia"]}
D = {"facts": {"a": {"source": {"name": "10-K", "url": "https://a.example", "date": "2026-01-01"}},
               "b": {"source": {"name": "10-K", "url": "https://a.example", "date": "2026-01-01"}}}}
CH = "0:00 เปิดตอน\n0:30 บทที่ 1: ต้นน้ำ\n2:13 ปิดท้าย"


def test_body_fields():
    b = build_body(S, D, CH, "private")
    sn, st = b["snippet"], b["status"]
    assert len(sn["title"]) == 100 and sn["categoryId"] == "25" and sn["defaultAudioLanguage"] == "th"
    assert st["privacyStatus"] == "private" and st["selfDeclaredMadeForKids"] is False


def test_description_has_chapters_sources_disclaimer_no_shorts():
    d = build_body(S, D, CH, "private")["snippet"]["description"]
    assert "0:00 เปิดตอน" in d and d.count("https://a.example") == 1
    assert "ไม่ใช่คำแนะนำการลงทุน" in d and "#shorts" not in d.lower()


def test_zero_width_space_stripped():
    s = {"title": "หัว​ข้อ​", "description": "เรื่อง​ย่อ", "tags": []}
    sn = build_body(s, D, CH, "private")["snippet"]
    assert sn["title"] == "หัวข้อ" and "​" not in sn["description"]
