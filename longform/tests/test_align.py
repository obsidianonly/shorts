import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from align import (asr_stream, char_times, fill, match_fraction, proportional_times,  # noqa: E402
                   spoken_times, strip_index)


def mono(xs):
    return all(a <= b + 1e-9 for a, b in zip(xs, xs[1:]))


def test_strip_index_drops_spaces_punct_zwsp_and_casefolds():
    chars, idx = strip_index("Ab, ก่อน​ 1.5%!")
    assert chars == "abก่อน15"
    assert idx == [0, 1, 4, 5, 6, 7, 10, 12]


def test_asr_stream_spreads_word_time_over_its_chars():
    chars, times = asr_stream([(" สวัสดี", 0.0, 0.6), (" AI,", 1.0, 1.2)])
    assert chars == "สวัสดีai"
    assert times[0] == 0.0 and abs(times[1] - 0.1) < 1e-9 and abs(times[5] - 0.5) < 1e-9
    assert times[6] == 1.0 and abs(times[7] - 1.1) < 1e-9


def test_char_times_exact_match_copies_asr_times():
    t = [0.1 * i for i in range(10)]
    assert char_times("abcdefghij", "abcdefghij", t) == t


def test_char_times_insertion_deletion_substitution():
    script = "abcdefghijklmnop"
    # ASR: junk "zz" inserted after "abc", "fg" deleted, "k" heard as "x"
    asr = "abczzdehijxlmnop"
    times = [float(i) for i in range(len(asr))]
    ct = char_times(script, asr, times)
    assert len(ct) == len(script) and mono(ct)
    assert ct[0] == 0.0 and ct[2] == 2.0          # abc matched
    assert ct[3] == 5.0 and ct[4] == 6.0          # d e matched after the junk
    assert 6.0 < ct[5] < ct[6] < 7.0              # f g (deleted) interpolated between e and h
    assert ct[7] == 7.0                           # h
    assert 9.0 < ct[10] < 11.0                    # k (substituted) between j and l
    assert ct[-1] == 15.0


def test_char_times_unmatched_edges_and_empty_asr():
    ct = char_times("xxabc", "abc", [1.0, 1.1, 1.2])
    assert mono(ct) and ct[0] >= 0.0 and ct[1] < 1.0 and ct[2:] == [1.0, 1.1, 1.2]
    ct = char_times("abcyy", "abc", [1.0, 1.1, 1.2])
    assert mono(ct) and ct[3] >= 1.2 and ct[4] >= ct[3]
    assert char_times("abc", "", []) == [0.0, 0.0, 0.0]


def test_char_times_never_goes_backwards_with_crossing_asr_times():
    ct = char_times("abcd", "abcd", [0.0, 2.0, 1.0, 3.0])
    assert mono(ct)


def test_match_fraction():
    assert match_fraction("abcdefghij", "abcdefghij") == 1.0
    assert match_fraction("abcdefghij", "abcde") == 0.5
    assert match_fraction("", "x") == 0.0


def test_fill_gives_skipped_positions_the_next_known_time():
    assert fill(5, [0, 2, 4], [1.0, 2.0, 3.0]) == [1.0, 2.0, 2.0, 3.0, 3.0]
    assert fill(4, [0, 1], [1.0, 2.0]) == [1.0, 2.0, 2.0, 2.0]
    assert fill(2, [], []) == [0.0, 0.0]


def test_proportional_times_cover_lines_and_snap_to_pause():
    text = "ก" * 30 + "\n" + "ข" * 60
    ct = proportional_times(text, 9.0, [])
    assert len(ct) == len(text) and mono(ct) and ct[0] == 0.0
    assert abs(ct[31] - 3.0) < 1e-6                          # second line starts at 30/90 of 9 s
    assert abs(proportional_times(text, 9.0, [3.4])[31] - 3.4) < 1e-6   # near pause wins
    assert abs(proportional_times(text, 9.0, [6.5])[31] - 3.0) < 1e-6   # far pause ignored
    assert proportional_times(text, 9.0, [])[-1] < 9.0


def test_proportional_times_skip_blank_lines():
    ct = proportional_times("กก\n\nขข", 4.0, [])
    assert ct[0] == 0.0 and abs(ct[4] - 2.0) < 1e-6 and ct[2] == ct[3] == ct[4]


def test_spoken_times_end_to_end_with_synthetic_words():
    text = "สวัสดี ครับ\nเอ็นวิเดีย"
    words = [("สวัสดี", 0.5, 1.1), ("ครับ", 1.2, 1.6), ("Nvidia", 2.0, 2.6)]   # ASR wrote the English name
    times, ratio = spoken_times(text, words)
    assert len(times) == len(text) and mono(times)
    assert times[0] == 0.5 and times[7] == 1.2
    assert 1.6 <= times[12] <= 2.6                     # เอ็นวิเดีย takes the time of the unmatched ASR word
    assert abs(ratio - 0.5) < 1e-9


def test_tail_heard_detects_a_cut_off_take():
    from align import tail_heard
    script = "ก" * 50 + "abcdefghijklmnopqrstuvwxyz" * 4
    assert tail_heard(script, script) == 1.0
    assert tail_heard(script, script[:-60], n=80) < 0.35          # last 60 of 80 chars never spoken
    assert tail_heard("abc", "") == 0.0 and tail_heard("", "x") == 1.0


def test_load_audio_decodes_with_ffmpeg(tmp_path):
    import shutil, subprocess
    import pytest
    pytest.importorskip("numpy")
    if not shutil.which("ffmpeg"):
        pytest.skip("no ffmpeg")
    from align import load_audio
    wav = tmp_path / "t.wav"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=440:d=2", str(wav)], check=True)
    a = load_audio(wav)
    assert str(a.dtype) == "float32" and a.shape == (32000,) and abs(a).max() > 0.05


def test_skipped_spans_finds_text_squeezed_into_no_time():
    from align import skipped_spans
    text = "ก" * 300
    times = [i / 12 for i in range(300)]                 # normal speech, 12 chars/s
    assert skipped_spans(text, times) == []
    t2 = times[:100] + [times[99] + 0.01 * k for k in range(1, 101)] + [times[99] + 1 + (k / 12) for k in range(100)]
    spans = skipped_spans(text, t2)                        # chars 100-199 squeezed into 1 s
    assert len(spans) == 1 and spans[0][0] <= 100 and spans[0][1] >= 199
