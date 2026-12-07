"""Time every character of the narration from the real voice.

faster-whisper (speech recognition) gives words with times; we line its characters up with the script's
characters (difflib) and interpolate the characters it missed. Everything except `transcribe` is pure and
unit-tested; `transcribe` imports faster-whisper lazily (installed in L1 from requirements-long.txt).
"""
import difflib
import unicodedata

SNAP = 1.2          # proportional fallback: a pause within this many seconds of a line end becomes the boundary
MIN_MATCH = 0.5     # below this share of matched characters the alignment is not trusted (Thai whisper-small on Gemini voice: 59-70 % measured)

_models = {}


def keep(c):
    """Characters used for matching: letters, Thai vowel/tone marks and digits (no spaces/punctuation/U+200B)."""
    return unicodedata.category(c)[0] in "LMN"


def strip_index(text):
    """Casefolded matching characters of `text` and the index of each one in `text`."""
    chars, idx = [], []
    for i, c in enumerate(text):
        if keep(c):
            chars.append(c.casefold() if len(c.casefold()) == 1 else c)
            idx.append(i)
    return "".join(chars), idx


def asr_stream(words):
    """[(word, start, end)] -> (characters, start time of each character spread evenly over its word)."""
    chars, times = [], []
    for w, s, e in words:
        cs = strip_index(w)[0]
        for k, c in enumerate(cs):
            chars.append(c)
            times.append(s + (e - s) * k / len(cs))
    return "".join(chars), times


def _align(script, asr, times):
    n, m = len(script), len(asr)
    if not n:
        return [], 0.0
    if not m:
        return [0.0] * n, 0.0
    out = [None] * n
    matched = 0
    sm = difflib.SequenceMatcher(None, script, asr, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            out[i1:i2] = times[j1:j2]
            matched += i2 - i1
        elif op == "replace":   # heard differently: spread over the times of what was heard instead
            lo, hi = times[j1], times[j2] if j2 < m else times[-1]
            for i in range(i1, i2):
                out[i] = lo + (hi - lo) * (i - i1) / (i2 - i1)
        # "delete" (not heard) stays None and is interpolated; "insert" (extra ASR text) is ignored
    anchors = [(-1, 0.0)] + [(i, t) for i, t in enumerate(out) if t is not None] + [(n, times[-1])]
    for (a, ta), (b, tb) in zip(anchors, anchors[1:]):
        for i in range(a + 1, b):
            out[i] = ta + (tb - ta) * (i - a) / (b - a)
    best = 0.0
    for i, t in enumerate(out):   # never go backwards in time
        best = max(best, t)
        out[i] = best
    return out, matched / n


def char_times(script_chars, asr_chars, asr_times):
    """Time for each script character (monotonic non-decreasing), from the recognised characters and times."""
    return _align(script_chars, asr_chars, asr_times)[0]


def match_fraction(script_chars, asr_chars):
    """Share of script characters that the recogniser heard exactly."""
    if not script_chars:
        return 0.0
    sm = difflib.SequenceMatcher(None, script_chars, asr_chars, autojunk=False)
    return sum(b.size for b in sm.get_matching_blocks()) / len(script_chars)


def tail_heard(script_chars, asr_chars, n=80):
    """Share of the last `n` script characters the recogniser heard (low = the recording was cut off)."""
    if not script_chars:
        return 1.0
    start = max(0, len(script_chars) - n)
    sm = difflib.SequenceMatcher(None, script_chars, asr_chars, autojunk=False)
    hit = sum(max(0, b.a + b.size - max(b.a, start)) for b in sm.get_matching_blocks())
    return hit / (len(script_chars) - start)


def fill(n, positions, values):
    """Times for positions 0..n-1 given times at sorted `positions`: a position without one takes the next
    known time (the last one at the end). Used for spaces/punctuation and to map back through respellings."""
    if not positions:
        return [0.0] * n
    out, k = [], 0
    for p in range(n):
        while k < len(positions) - 1 and positions[k] < p:
            k += 1
        out.append(values[k])
    return out


def spoken_times(text, words):
    """Time for every character of `text` (what was sent to TTS) from ASR words; also the matched share."""
    script, idx = strip_index(text)
    asr, times = asr_stream(words)
    ct, ratio = _align(script, asr, times)
    return fill(len(text), idx, ct), ratio


def proportional_times(text, dur, sil, snap=SNAP):
    """Fallback without ASR: time by character count per line; a line boundary moves to a detected pause
    (silence midpoint) within `snap` seconds. Lines are separated by newlines; blank lines are skipped."""
    lines, pos = [], 0
    for part in text.split("\n"):
        if part:
            lines.append((pos, part))
        pos += len(part) + 1
    if not lines:
        return [0.0] * len(text)
    lens = [len(p) for _, p in lines]
    tot, acc, bounds = sum(lens), 0, []
    for L in lens[:-1]:
        acc += L
        est = dur * acc / tot
        near = min(sil, key=lambda x: abs(x - est)) if sil else None
        ok = near is not None and abs(near - est) < snap and (not bounds or near > bounds[-1] + 0.5)
        bounds.append(near if ok else est)
    edges = [0.0] + bounds + [dur]
    positions, values = [], []
    for k, (off, part) in enumerate(lines):
        a, b = edges[k], edges[k + 1]
        for c in range(len(part)):
            positions.append(off + c)
            values.append(a + (b - a) * c / len(part))
    return fill(len(text), positions, values)


def load_audio(path, sr=16000):
    """Mono float32 samples at `sr` Hz, decoded by the ffmpeg command line (faster-whisper's own PyAV decoding
    breaks with newer PyAV releases: "open() got an unexpected keyword argument 'metadata_errors'")."""
    import subprocess
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1",
                          "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def transcribe(wav, model_name="small"):
    """[(word, start, end)] for a Thai recording, via faster-whisper on CPU (model cached per process)."""
    from faster_whisper import WhisperModel   # lazy: only L1 installs it
    if model_name not in _models:
        _models[model_name] = WhisperModel(model_name, device="cpu", compute_type="int8")
    segs, _ = _models[model_name].transcribe(load_audio(wav), language="th", word_timestamps=True,
                                             condition_on_previous_text=False)
    return [(w.word, w.start, w.end) for s in segs for w in (s.words or [])]


SKIP_WINDOW = 60      # characters (not counting spaces/newlines)
SKIP_MAX_CPS = 24.0   # Gemini speaks Thai at ~11-14 chars/s; 60 chars inside 2.5 s means they were not spoken


def skipped_spans(text, times, window=SKIP_WINDOW, max_cps=SKIP_MAX_CPS):
    """[(start, end)] character ranges of `text` that the voice skipped: with times from speech recognition, a
    skipped stretch shows up as many characters squeezed into almost no time. Pure function."""
    idx = [i for i, c in enumerate(text) if not c.isspace()]
    spans = []
    for k in range(len(idx) - window):
        a, b = idx[k], idx[k + window]
        if times[b] - times[a] < window / max_cps:
            if spans and a <= spans[-1][1]:
                spans[-1][1] = b
            else:
                spans.append([a, b])
    return [tuple(x) for x in spans]

