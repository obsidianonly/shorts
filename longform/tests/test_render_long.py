import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from render_long import offsets, page_seg, shifted, yt_chapters  # noqa: E402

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


def test_page_seg_shifts_ct_and_keeps_text():
    seg = {"subs": [{"start": 0.3, "end": 1.0, "text": "ab"}], "text": "a\nb", "ct": [0.3, 0.6, 0.71]}
    assert page_seg(seg, 0.25) == {"subs": [{"start": 0.55, "end": 1.25, "text": "ab"}], "text": "a\nb",
                                   "ct": [0.55, 0.85, 0.96]}


def test_page_seg_old_timings_have_no_ct():
    assert page_seg({"subs": []}, 0.25) == {"subs": []}


def test_prepare_body_writes_shifted_ct(tmp_path):
    import json
    from render_long import prepare_body
    ep = tmp_path / "ep"
    (ep / "film").mkdir(parents=True)
    (ep / "film" / "index.html").write_text("<html></html>", encoding="utf-8")
    (ep / "data.json").write_text("{}", encoding="utf-8")
    tm = {"lead": 0.25, "segments": [
        {"id": "opening", "kind": "frame", "subs": [], "text": "x", "ct": [0.0], "total": 1.0},
        {"id": "ch1", "kind": "body", "n": 1, "total": 3.0, "subs": [{"start": 0.0, "end": 2.0, "text": "ab"}],
         "text": "ab", "ct": [0.0, 1.5]}]}
    film = prepare_body(ep, tm)
    lf = json.loads((film / "lf" / "timings.json").read_text(encoding="utf-8"))
    assert list(lf["segments"]) == ["ch1"]
    ch1 = lf["segments"]["ch1"]
    assert ch1["ct"] == [0.25, 1.75] and ch1["text"] == "ab" and ch1["subs"][0]["start"] == 0.25
    assert ch1["total"] == 3.0


def test_level_gain_brings_segments_to_target():
    import render_long as rl
    assert rl.level_gain(-26.0) == 6.0
    assert rl.level_gain(-14.0) == -6.0
    assert rl.level_gain(-40.0) == 12.0        # clamped
    assert rl.level_gain(None) == 0.0 and rl.level_gain(-70.0) == 0.0


def test_pick_music_prefers_longform_folder_and_named_track(tmp_path):
    import pytest
    import render_long as rl
    lng, shared = tmp_path / "long", tmp_path / "shared"
    lng.mkdir(); shared.mkdir()
    (shared / "slow.mp3").write_bytes(b"x")
    s = {"date": "2026-12-13"}
    assert rl.pick_music(s, lng, shared).name == "slow.mp3"          # empty long folder -> shared
    (lng / "fast.mp3").write_bytes(b"x"); (lng / "README.md").write_text("x")
    assert rl.pick_music(s, lng, shared).name == "fast.mp3"          # long folder wins, non-audio ignored
    assert rl.pick_music({**s, "music": "slow.mp3"}, lng, shared).name == "slow.mp3"
    with pytest.raises(SystemExit):
        rl.pick_music({**s, "music": "missing.mp3"}, lng, shared)
