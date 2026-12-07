import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from voice_long import (check_total, cut_points, groups, load_pronounce, respell, sane, seg_hash,  # noqa: E402
                        spoken, subs_from_ct, take_text, tts_take, TTSError)

TABLE = {"Nvidia": "เอ็นวิเดีย", "SK Hynix": "เอสเคไฮนิกซ์", "Hynix": "ไฮนิกซ์", "AI": "เอไอ",
         "OpenAI": "โอเพนเอไอ", "ดอลลาร์": "ดอลล่าร์"}


def test_spoken_replaces_names_and_thai_words():
    assert spoken("Nvidia ได้ 5 พันล้านดอลลาร์", TABLE) == "เอ็นวิเดีย ได้ 5 พันล้านดอลล่าร์"


def test_spoken_longest_match_first():
    assert spoken("SK Hynix กับ Hynix", TABLE) == "เอสเคไฮนิกซ์ กับ ไฮนิกซ์"
    assert spoken("OpenAI ใช้ AI", TABLE) == "โอเพนเอไอ ใช้ เอไอ"


def test_spoken_is_case_sensitive_and_respects_english_word_edges():
    assert spoken("NVIDIA nvidia", TABLE) == "NVIDIA nvidia"
    assert spoken("RAID AIM AI.", TABLE) == "RAID AIM เอไอ."
    assert spoken("ชิปAIของ", TABLE) == "ชิปเอไอของ"     # Thai letters next to the name are fine


def test_respell_index_map_points_back_to_original():
    text = "ดู Nvidia นะ"
    sp, idx = respell(text, TABLE)
    assert len(idx) == len(sp)
    assert all(a <= b for a, b in zip(idx, idx[1:]))
    assert sp[idx.index(3)] == "เ" and idx[sp.index("เ")] == 3          # replacement starts at the name
    assert idx[-1] == len(text) - 1 and sp[-1] == text[-1]              # untouched tail maps 1:1
    assert set(idx[sp.index("เ"):sp.index("เ") + len("เอ็นวิเดีย")]) <= set(range(3, 9))


def test_load_pronounce_merges_episode_overrides(tmp_path):
    base = tmp_path / "p.json"
    base.write_text(json.dumps({"_note": "x", "Nvidia": "เอ็นวิเดีย", "Arm": "อาร์ม"}), encoding="utf-8")
    t = load_pronounce({"pronounce": {"Arm": "อาร์มโฮลดิงส์"}}, base)
    assert t == {"Nvidia": "เอ็นวิเดีย", "Arm": "อาร์มโฮลดิงส์"}
    with pytest.raises(SystemExit):
        load_pronounce({"pronounce": ["bad"]}, base)


def test_repo_pronounce_table_covers_the_pilot_english_names():
    from lf_common import LONG
    t = load_pronounce({}, LONG / "pronounce.json")
    for k in ["Nvidia", "NVIDIA", "TSMC", "ASML", "AMD", "AWS", "Azure", "EUV", "HBM", "SK Hynix", "OpenAI", "AI"]:
        assert k in t, k
    assert t["Nvidia"] == "เอ็นวิเดีย" and t["ดอลลาร์"] == "ดอลล่าร์"
    assert all(isinstance(v, str) and v for v in t.values())


def test_sanity_bounds():
    # 1200 chars at 12 chars/s = 100 s expected; allowed 60-160 s
    assert sane(1200, 100.0) and sane(1200, 60.0) and sane(1200, 160.0)
    assert not sane(1200, 59.0) and not sane(1200, 161.0)


def seg(i, kind, n, lines):
    return {"id": i, "kind": kind, "n": n, "title": "", "lines": lines}


def episode(chapters):
    out = [seg("opening", "frame", 0, ["o"])]
    for n in range(1, chapters + 1):
        out += [seg(f"interlude{n}", "frame", n, ["i"]), seg(f"ch{n}", "body", n, ["c"])]
    return out + [seg("closing", "frame", 0, ["z"])]


def test_groups_two_chapters_per_call_opening_first_closing_last():
    ids = [[s["id"] for s in g] for g in groups(episode(6))]
    assert ids == [["opening", "interlude1", "ch1", "interlude2", "ch2"],
                   ["interlude3", "ch3", "interlude4", "ch4"],
                   ["interlude5", "ch5", "interlude6", "ch6", "closing"]]
    assert len(groups(episode(5))) == 3 and len(groups(episode(2))) == 1
    assert [s["id"] for g in groups(episode(5)) for s in g] == [s["id"] for s in episode(5)]


def test_take_text_joins_lines_and_segments():
    segs = [seg("opening", "frame", 0, ["ab", "cd"]), seg("interlude1", "frame", 1, ["ef"])]
    text, offs = take_text(segs)
    assert text == "ab\ncd\n\nef" and offs == [0, 7]


def test_cut_points_snap_to_pause_between_segments():
    text = "ab\n\ncd\n\nef"          # segments start at 0, 4, 8
    ct = [0.0, 0.5, 1.0, 1.0, 2.0, 2.5, 3.0, 3.0, 4.0, 4.5]
    assert cut_points(text, [0, 4, 8], ct, [1.3, 3.6], 5.0) == [0.0, 1.3, 3.6, 5.0]
    # no pause near -> midpoint between last char of the previous segment and first char of the next
    assert cut_points(text, [0, 4, 8], ct, [], 5.0) == [0.0, 1.25, 3.25, 5.0]
    # a pause farther than 1 s from the aligned boundary is ignored
    assert cut_points(text, [0, 4, 8], ct, [1.3, 4.9], 5.0)[2] == 3.25


def test_cut_points_ignore_trailing_punctuation_of_previous_segment():
    text = "ab.\n\ncd"
    ct = [0.0, 0.5, 2.0, 2.0, 2.0, 2.0, 2.5]     # '.' and newlines carry the next char's time
    assert cut_points(text, [0, 5], ct, [], 3.0) == [0.0, 1.25, 3.0]


def test_subs_from_ct_start_at_first_char_and_cover_to_end():
    text = "สวัสดี ครับ\nบรรทัดสอง"
    ct = [0.3 + 0.1 * i for i in range(len(text))]
    subs = subs_from_ct(text, ct, 9.0)
    assert [s["text"] for s in subs] == ["สวัสดี ครับ", "บรรทัดสอง"]
    assert subs[0]["start"] == 0.3 and subs[1]["start"] == round(ct[12], 3)
    assert subs[0]["end"] == subs[1]["start"] and subs[-1]["end"] == 9.0


def test_long_line_is_chunked_at_its_own_times():
    line = " ".join(["คำทดสอบ"] * 20)
    ct = [i / 10 for i in range(len(line))]
    subs = subs_from_ct(line, ct, 20.0)
    assert len(subs) > 1
    assert subs[1]["start"] == round(ct[len(subs[0]["text"]) + 1], 3)   # second chunk starts after first + space
    assert " ".join(s["text"] for s in subs) == line


def test_hash_changes_with_text():
    a = {"id": "ch1", "lines": ["x"]}
    b = {"id": "ch1", "lines": ["y"]}
    assert seg_hash(a) != seg_hash(b) and seg_hash(a) == seg_hash(dict(a))


def test_check_total_window():
    assert check_total(600, False, False) is None
    assert check_total(750, False, False) and check_total(300, False, False)
    assert check_total(750, True, False) is None and check_total(750, False, True) is None


class Resp:
    def __init__(self, code, payload=None):
        self.status_code, self.payload, self.text = code, payload, json.dumps(payload or {})

    def json(self):
        return self.payload


AUDIO = {"candidates": [{"content": {"parts": [{"inlineData": {"mimeType": "audio/L16;codec=pcm;rate=24000",
                                                              "data": "AAAAAA=="}}]}}]}


def test_tts_take_waits_65s_on_429_and_never_switches_model(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "k")
    calls, waits = [], []
    replies = [Resp(429), Resp(503), Resp(200, AUDIO)]

    def post(url, **kw):
        calls.append(url)
        return replies.pop(0)
    tts_take("ข้อความ", tmp_path / "v.wav", model="m-one", post=post, sleep=waits.append)
    assert waits == [65, 65] and len(calls) == 3 and all("/models/m-one:" in u for u in calls)
    assert (tmp_path / "v.wav").stat().st_size > 44


def test_tts_take_gives_up_after_12_tries(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "k")
    calls = []
    with pytest.raises(SystemExit):
        tts_take("x", tmp_path / "v.wav", model="m", post=lambda url, **kw: calls.append(1) or Resp(429),
                 sleep=lambda s: None)
    assert len(calls) == 12


def test_tts_take_raises_ttserror_on_bad_request(tmp_path, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "k")
    with pytest.raises(TTSError):
        tts_take("x", tmp_path / "v.wav", model="m", post=lambda url, **kw: Resp(400), sleep=lambda s: None)
    with pytest.raises(TTSError):
        tts_take("x", tmp_path / "v.wav", model="m", post=lambda url, **kw: Resp(200, {"candidates": []}),
                 sleep=lambda s: None)


def fake_pipeline(monkeypatch, fail_full=False, tail=0.9, fail_group=False, match_full=0.8, group_skips=0):
    import voice_long
    recorded = []
    skips = [group_skips]

    def record_take(segs, table, wav):
        recorded.append([s["id"] for s in segs])
        if (fail_full and len(segs) > 5) or (fail_group and len(segs) <= 5):
            raise voice_long.TakeFailed("bad")

    def process_take(segs, wav, table, vdir, log, require_aligned=False):
        log.append("heard")
        full = len(segs) > 5
        if require_aligned and not (match_full >= 0.6):
            raise voice_long.TakeFailed("alignment")
        skipped = []
        if not full and skips[0] > 0:
            skips[0] -= 1
            skipped = ["missing words"]
        return {"entries": [{"id": s["id"]} for s in segs], "aligned": (match_full if full else 0.8) >= 0.6,
                "skipped": skipped,
                "match": match_full if full else 0.8,
                "tail": tail if len(segs) > 5 else 0.9}
    monkeypatch.setattr(voice_long, "record_take", record_take)
    monkeypatch.setattr(voice_long, "process_take", process_take)
    return recorded


def test_record_episode_one_take(monkeypatch, tmp_path):
    from voice_long import record_episode
    rec = fake_pipeline(monkeypatch)
    out, aligned, takes, match = record_episode(episode(6), {}, tmp_path, tmp_path)
    assert len(rec) == 1 and takes == 1 and aligned and match == [0.8]
    assert [e["id"] for e in out] == [s["id"] for s in episode(6)]
    assert (tmp_path / "asr.txt").exists()


def test_record_episode_falls_back_to_groups_when_take_fails(monkeypatch, tmp_path):
    from voice_long import record_episode
    rec = fake_pipeline(monkeypatch, fail_full=True)
    out, aligned, takes, match = record_episode(episode(6), {}, tmp_path, tmp_path)
    assert takes == 3 and len(rec) == 4 and [e["id"] for e in out] == [s["id"] for s in episode(6)]


def test_record_episode_falls_back_when_take_is_cut_off(monkeypatch, tmp_path):
    from voice_long import record_episode
    rec = fake_pipeline(monkeypatch, tail=0.1)
    _, _, takes, _ = record_episode(episode(6), {}, tmp_path, tmp_path)
    assert takes == 3 and len(rec) == 4


def test_record_episode_stops_when_a_group_fails(monkeypatch, tmp_path):
    from voice_long import record_episode
    fake_pipeline(monkeypatch, fail_full=True, fail_group=True)
    with pytest.raises(SystemExit):
        record_episode(episode(6), {}, tmp_path, tmp_path)


def test_record_episode_unaligned_full_take_goes_straight_to_groups(monkeypatch, tmp_path):
    from voice_long import record_episode
    rec = fake_pipeline(monkeypatch, match_full=0.3)
    out, aligned, takes, _ = record_episode(episode(6), {}, tmp_path, tmp_path)
    assert len(rec) == 4 and takes == 3 and aligned          # full take recorded once, then 3 groups
    assert [e["id"] for e in out] == [s["id"] for s in episode(6)]


def test_record_episode_records_a_group_again_when_it_skips_text(monkeypatch, tmp_path):
    from voice_long import record_episode
    rec = fake_pipeline(monkeypatch, fail_full=True, group_skips=1)
    out, _, takes, _ = record_episode(episode(6), {}, tmp_path, tmp_path)
    assert len(rec) == 5 and rec[1] == rec[2] and takes == 3       # full take, group 1 twice, groups 2-3
    assert [e["id"] for e in out] == [s["id"] for s in episode(6)]


def test_record_episode_stops_when_a_group_skips_text_twice(monkeypatch, tmp_path):
    from voice_long import record_episode
    fake_pipeline(monkeypatch, fail_full=True, group_skips=2)
    with pytest.raises(SystemExit, match="skipped script text twice"):
        record_episode(episode(6), {}, tmp_path, tmp_path)


def test_cut_points_never_clip_start_of_next_segment():
    text = "ab\n\ncd"                       # segments start at 0, 4
    ct = [0.0, 0.5, 1.0, 1.0, 2.0, 2.5]   # a = 0.5 (char 'b'), b = 2.0
    assert cut_points(text, [0, 4], ct, [2.3], 4.0)[1] == 1.25    # silence after next segment's start: ignored
    assert cut_points(text, [0, 4], ct, [2.0], 4.0)[1] == 2.0     # s == b allowed
    assert cut_points(text, [0, 4], ct, [0.5], 4.0)[1] == 1.25    # s == a not allowed


def test_respell_digits_plural_possessive():
    t = {"nm": "นาโนเมตร", "GW": "กิกะวัตต์", "GPU": "จีพียู", "Nvidia": "เอ็นวิเดีย"}
    assert spoken("3nm และ 10GW", t) == "3นาโนเมตร และ 10กิกะวัตต์"
    assert spoken("GPUs ของ Nvidia's", t) == "จีพียู ของ เอ็นวิเดีย"
    assert spoken("GPUS Nvidiaz", t) == "GPUS Nvidiaz"
    sp, idx = respell("Nvidia's x", t)
    assert sp == "เอ็นวิเดีย x" and len(idx) == len(sp) and idx[-1] == 9


def test_repo_table_has_hardware_names():
    from lf_common import LONG
    t = load_pronounce({}, LONG / "pronounce.json")
    for k in ["DRAM", "NAND", "TPU", "LLM", "NVLink", "Foxconn", "Rubin", "Blackwell", "CoreWeave"]:
        assert t.get(k), k
