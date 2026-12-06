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
