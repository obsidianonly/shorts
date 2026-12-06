import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from render_long import offsets, shifted, yt_chapters  # noqa: E402

TM = {"lead": 0.25, "segments": [
    {"id": "opening", "kind": "frame", "n": 0, "title": "", "total": 30.0},
    {"id": "interlude1", "kind": "frame", "n": 1, "title": "ต้นน้ำ", "total": 8.0},
    {"id": "ch1", "kind": "body", "n": 1, "title": "ต้นน้ำ", "total": 95.5},
    {"id": "interlude2", "kind": "frame", "n": 2, "title": "กลางน้ำ", "total": 8.0},
    {"id": "ch2", "kind": "body", "n": 2, "title": "กลางน้ำ", "total": 100.0},
    {"id": "closing", "kind": "frame", "n": 0, "title": "", "total": 20.0}]}


def test_offsets():
    assert offsets(TM) == [0.0, 30.0, 38.0, 133.5, 141.5, 241.5]


def test_yt_chapters():
    assert yt_chapters(TM).splitlines() == ["0:00 เปิดตอน", "0:30 บทที่ 1: ต้นน้ำ", "2:13 บทที่ 2: กลางน้ำ", "4:01 ปิดท้าย"]


def test_shifted():
    assert shifted([{"start": 0.0, "end": 1.0, "text": "a"}], 0.25) == [{"start": 0.25, "end": 1.25, "text": "a"}]


def test_voice_is_stale():
    from lf_common import segments
    from render_long import voice_is_stale
    from voice_long import seg_hash
    script = {"show_title": "x", "opening": {"lines": ["a"]}, "closing": {"lines": ["z"]},
              "chapters": [{"title": "t", "intro": ["i"], "lines": ["l"]}]}
    tm = {"segments": [{"hash": seg_hash(s)} for s in segments(script)]}
    assert not voice_is_stale(script, tm)
    script["chapters"][0]["lines"] = ["changed"]
    assert voice_is_stale(script, tm)
    assert voice_is_stale(script, {"segments": tm["segments"][:-1]})
