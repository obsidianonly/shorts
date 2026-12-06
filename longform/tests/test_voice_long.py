import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from voice_long import line_subs, seg_hash  # noqa: E402


def test_subs_cover_whole_voice_in_order():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [])
    assert subs[0]["start"] == 0.0 and abs(subs[-1]["end"] - 9.0) < 1e-6
    assert all(a["end"] <= b["start"] + 1e-6 for a, b in zip(subs, subs[1:]))


def test_line_boundary_snaps_to_nearby_pause():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [3.4])  # proportional boundary = 3.0
    first_line_end = max(s["end"] for s in subs if s["text"].startswith("ก"))
    assert abs(first_line_end - 3.4) < 1e-6


def test_far_pause_ignored():
    subs = line_subs(["ก" * 30, "ข" * 60], 9.0, [6.5])
    first_line_end = max(s["end"] for s in subs if s["text"].startswith("ก"))
    assert abs(first_line_end - 3.0) < 1e-6


def test_long_line_is_chunked():
    words = " ".join(["คำทดสอบ"] * 20)
    assert len(line_subs([words], 10.0, [])) > 1


def test_hash_changes_with_text():
    a = {"id": "ch1", "lines": ["x"]}
    b = {"id": "ch1", "lines": ["y"]}
    assert seg_hash(a) != seg_hash(b) and seg_hash(a) == seg_hash(dict(a))


def test_keep_segment_refreshes_title_kind_n():
    from voice_long import keep_segment
    old = {"id": "interlude1", "title": "เก่า", "kind": "frame", "n": 1, "hash": "h", "dur": 3.0}
    new = keep_segment(old, {"title": "ใหม่", "kind": "frame", "n": 2})
    assert new["title"] == "ใหม่" and new["n"] == 2 and new["hash"] == "h" and new["dur"] == 3.0
    assert old["title"] == "เก่า"


def test_too_long_detects_runaway():
    from voice_long import too_long
    assert not too_long(1200, 110.0)   # ~11 chars/s
    assert too_long(1200, 655.0)
    assert not too_long(1200, 2 * 100 + 5) and too_long(1200, 205.1)


def test_check_total_window():
    from voice_long import check_total
    assert check_total(600, False, False) is None
    assert check_total(750, False, False) and check_total(300, False, False)
    assert check_total(750, True, False) is None and check_total(750, False, True) is None
