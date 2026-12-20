import copy
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from validate_long import check, numbers_in, sources_md  # noqa: E402
from lf_common import segments  # noqa: E402

LINE = "บริษัทนี้ขายชิปให้ศูนย์ข้อมูลทั่วโลกและเป็นหัวใจของยุค AI ที่ทุกคนพูดถึงกันอยู่ตอนนี้"  # 79 chars


def data():
    return {"asof": "2026-12-06", "companies": {},
            "facts": {"f1": {"text": "x", "numbers": ["115.2", "88%"],
                             "source": {"name": "10-K", "url": "https://example.com", "date": "2026-02-26"}}}}


def script(n_ch=5, lines_per_ch=13):
    ch = [{"title": f"บท {i}", "intro": ["มาดูกันต่อเลย"], "lines": [LINE] * lines_per_ch, "facts": ["f1"]}
          for i in range(n_ch)]
    return {"date": "2026-12-06", "style": "whiteboard", "show_title": "ทดสอบ", "title": "ทดสอบ",
            "description": "d", "tags": ["a"], "opening": {"lines": [LINE] * 3, "facts": []},
            "chapters": ch, "closing": {"lines": [LINE] * 3, "facts": []}}


def test_valid_script_passes():
    assert check(script(), data()) == []


def test_segments_order():
    ids = [s["id"] for s in segments(script(n_ch=2))]
    assert ids == ["opening", "interlude1", "ch1", "interlude2", "ch2", "closing"]


def test_chapter_count():
    assert any("chapters" in e for e in check(script(n_ch=4, lines_per_ch=17), data()))


def test_too_short():
    assert any("length" in e for e in check(script(lines_per_ch=4), data()))


def test_too_long():
    assert any("length" in e for e in check(script(n_ch=6, lines_per_ch=20), data()))


def test_unknown_fact():
    s = script(); s["chapters"][0]["facts"] = ["nope"]
    assert any("nope" in e for e in check(s, data()))


def test_fact_needs_source():
    d = data(); d["facts"]["f1"]["source"]["url"] = ""
    assert any("source" in e for e in check(script(), d))


def test_untraced_number():
    s = script(); s["chapters"][1]["lines"][0] = "รายได้โต 37% ในปีเดียว"
    errs = check(s, data())
    assert any("37%" in e for e in errs)


def test_traced_number_and_small_ints_and_years_ok():
    s = script(); s["chapters"][1]["lines"][0] = "ปี 2026 รายได้ 115.2 พันล้าน คิดเป็น 88% จาก 3 กลุ่ม"
    assert check(s, data()) == []


def test_number_formats():
    assert numbers_in("1,234.5 ล้าน กับ 88% และ $40") == ["1234.5", "88%", "40"]


def test_long_line():
    s = script(); s["chapters"][0]["lines"][0] = "ก" * 161
    assert any("too long" in e for e in check(s, data()))


def test_sample_relaxed():
    s = script(n_ch=1, lines_per_ch=2); s["is_sample"] = True
    assert check(s, data()) == []


def test_sources_md_lists_used_facts():
    md = sources_md(script(), data())
    assert "https://example.com" in md and "2026-02-26" in md


def test_upper_bound_is_660():
    assert not any("length" in e for e in check(script(lines_per_ch=16), data()))   # ~626 s
    assert any("length" in e for e in check(script(lines_per_ch=17), data()))       # ~661 s
    s = script(lines_per_ch=18); s["is_sample"] = True                              # samples keep 720
    assert not any("length" in e for e in check(s, data()))


def test_episode_pronounce_must_be_text_to_text():
    s = script()
    s["pronounce"] = {"Arm": "อาร์ม"}
    assert check(s, data()) == []
    s["pronounce"] = {"Arm": 1}
    assert any("pronounce" in e for e in check(s, data()))
    s["pronounce"] = ["Arm"]
    assert any("pronounce" in e for e in check(s, data()))


def th(**kw):
    t = {"text": ["ถ้า Nvidia ล้ม", "ใครพังตาม?"], "mood": "worried", "logos": ["NVDA", "MSFT"], "accent": "red"}
    t.update(kw)
    s = script()
    s["thumbnail"] = t
    return check(s, data())


def test_thumbnail_ok_and_optional():
    assert th() == []
    assert th(mood="talk", accent="green", logos=[]) == []


def test_thumbnail_text_rules():
    assert th(text=[]) and th(text=["a", "b", "c"]) and th(text="abc")
    assert any("longer" in e for e in th(text=["ก" * 17]))
    assert th(text=["ก" * 16]) == []


def test_thumbnail_enums_and_logos():
    assert th(mood="angry") and th(accent="blue")
    assert any("logo" in e for e in th(logos=["NOPE_X"]))
    assert th(logos=["NVDA"] * 7)


def test_thumbnail_episode_logo(tmp_path):
    (tmp_path / "film" / "logos").mkdir(parents=True)
    (tmp_path / "film" / "logos" / "ZZZZ.png").write_bytes(b"x")
    s = script()
    s["thumbnail"] = {"text": ["a"], "logos": ["ZZZZ"]}
    assert check(s, data()) != []
    assert check(s, data(), tmp_path) == []


def test_thumbnail_photo_layout(tmp_path):
    (tmp_path / "film").mkdir()
    (tmp_path / "film" / "thumb_bg.jpg").write_bytes(b"x")
    s = script()
    s["thumbnail"] = {"text": ["a"], "layout": "photo", "bg": "film/thumb_bg.jpg", "badge": "70 ปี", "badge_label": "ขึ้นติดกัน"}
    assert check(s, data(), tmp_path) == []
    s["thumbnail"]["bg"] = "film/missing.jpg"
    assert any("background" in e for e in check(s, data(), tmp_path))
    s["thumbnail"]["bg"] = "../x.jpg"
    assert any("thumbnail.bg" in e for e in check(s, data(), tmp_path))
    s["thumbnail"] = {"text": ["a"], "layout": "photo", "bg": "film/thumb_bg.jpg", "logos": ["NVDA"]}
    assert any("logos" in e for e in check(s, data(), tmp_path))


def test_music_field_must_name_an_existing_track():
    import json
    from pathlib import Path
    import validate_long as v
    ep = Path(__file__).resolve().parents[1] / "episodes" / "_sample"
    script = json.loads((ep / "script.json").read_text(encoding="utf-8"))
    data = json.loads((ep / "data.json").read_text(encoding="utf-8"))
    assert not any("music" in e for e in v.check({**script, "music": "Dan Henig - Eternal Garden.mp3"}, data, ep))
    assert any("music track not found" in e for e in v.check({**script, "music": "nope.mp3"}, data, ep))
