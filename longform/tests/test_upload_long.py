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


def test_long_description_fits_bytes_and_keeps_chapters_disclaimer():
    s = {"title": "หัว", "description": "ก" * 3000, "tags": ["หุ้น"]}
    d = {"facts": {str(i): {"source": {"name": "n", "url": f"https://x{i}.example/" + "p" * 60}} for i in range(20)}}
    desc = build_body(s, d, CH, "private")["snippet"]["description"]
    assert len(desc.encode("utf-8")) <= 4900
    assert "0:30 บทที่ 1: ต้นน้ำ" in desc and "ไม่ใช่คำแนะนำการลงทุน" in desc and "#หุ้น" in desc


def test_tags_strip_zero_width_space():
    s = {"title": "t", "description": "d", "tags": ["หุ้น\u200bอเมริกา", "Nv\u200bidia"]}
    sn = build_body(s, D, CH, "private")["snippet"]
    assert sn["tags"] == ["หุ้นอเมริกา", "Nvidia"] and "\u200b" not in sn["description"]


def test_chapters_strip_zero_width_space():
    d = build_body(S, D, "0:00 เปิด​ตอน", "private")["snippet"]["description"]
    assert "​" not in d and "0:00 เปิดตอน" in d


def test_tags_trimmed_to_500():
    from upload_long import trim_tags
    tags = ["a" * 40 + str(i) for i in range(15)]
    out = trim_tags(tags)
    assert out == tags[:len(out)] and len(out) < 15
    assert sum(len(t) for t in out) + len(out) - 1 <= 500
    assert trim_tags(["ab cd", "x"]) == ["ab cd", "x"]
    spaced = ["a b" * 10] * 15  # 30 chars + 2
    out = trim_tags(spaced)
    assert sum(len(t) + 2 for t in out) + len(out) - 1 <= 500


def test_set_thumbnail_calls_api_and_survives_failure(tmp_path):
    from upload_long import set_thumbnail
    f = tmp_path / "t.jpg"
    f.write_bytes(b"x")
    calls = []

    class Thumbs:
        def __init__(self, fail):
            self.fail = fail

        def set(self, **kw):
            calls.append(kw)
            fail = self.fail

            class R:
                def execute(self):
                    if fail:
                        raise RuntimeError("quota")
            return R()

    class YT:
        def __init__(self, fail=False):
            self.t = Thumbs(fail)

        def thumbnails(self):
            return self.t

    media = lambda p, mimetype: (p, mimetype)  # noqa: E731
    assert set_thumbnail(YT(), "vid1", f, media) is True
    assert calls[0]["videoId"] == "vid1" and calls[0]["media_body"] == (str(f), "image/jpeg")
    assert set_thumbnail(YT(fail=True), "vid1", f, media) is False
    assert set_thumbnail(YT(), "vid1", tmp_path / "none.jpg", media) is False


def test_music_credit_lands_in_the_description_tail(tmp_path):
    import json
    import lf_common
    import upload_long as up
    (tmp_path / "a.mp3").write_bytes(b"x"); (tmp_path / "b.mp3").write_bytes(b"x")
    (tmp_path / "credits.json").write_text(json.dumps({"a.mp3": "🎵 a by X (CC BY 4.0)"}), encoding="utf-8")
    assert lf_common.music_credit(tmp_path / "a.mp3") == "🎵 a by X (CC BY 4.0)"
    assert lf_common.music_credit(tmp_path / "b.mp3") == "" and lf_common.music_credit(None) == ""
    script = {"title": "t", "description": "d", "tags": ["x"]}
    desc = up.build_body(script, {"facts": {}}, "0:00 a", "private", "🎵 a by X (CC BY 4.0)")["snippet"]["description"]
    assert "🎵 a by X (CC BY 4.0)" in desc and desc.index("🎵") < desc.index("ไม่ใช่คำแนะนำการลงทุน")
