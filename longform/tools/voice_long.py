"""Make the Thai voice for a long-form episode: one take, timed by speech recognition, cut per segment.

Usage: python longform/tools/voice_long.py longform/episodes/<dir> [--silent]
Writes <dir>/voice/<segment>.m4a, <dir>/voice/timings.json and <dir>/voice/asr.txt (what the recogniser heard).

1. The whole narration (all segments, pronunciation respellings applied) goes to Gemini TTS in ONE call, so
   the voice stays the same from start to end. If the take's length is implausible it is recorded once more,
   then the episode is recorded in groups (opening + 2 chapters, 2 chapters, ..., last 2 chapters + closing).
2. faster-whisper hears the take; every script character gets a time (align.py). If less than 50 % of the single
   take matches it is treated as failed (group takes); inside a group, timing falls back to character counts
   snapped to pauses (::warning::).
3. The take is cut at the pause nearest each segment boundary.
--silent: no TTS, no ASR; silent voice with proportional timing (drafts only).
Env: GEMINI_API_KEY, GEMINI_VOICE (default Charon), LONG_TTS_MODEL (default gemini-2.5-flash-preview-tts),
     LONG_ASR_MODEL (faster-whisper model, default small).
"""
import base64
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path

import requests

from align import (MIN_MATCH, asr_stream, fill, keep, proportional_times, skipped_spans, spoken_times, strip_index,
                   tail_heard,
                   transcribe)
from lf_common import CPS, LEAD, LONG, TAIL, env, read_json, segments, write_json
from make_video import STYLE, VOICE, chunk_phrases, duration, silences

TTS_MODEL = env("LONG_TTS_MODEL", "gemini-2.5-flash-preview-tts")
ASR_MODEL = env("LONG_ASR_MODEL", "small")
RETRY_CODES = (429, 500, 503)
TRIES, WAIT = 12, 65      # per TTS call: up to 12 tries, 65 s apart, on 429/500/503 (free quota ~3/min)
TAIL_MIN = 0.35           # less of the last ~80 script characters heard than this = the take was cut off
CUT_SNAP = 1.0            # a pause within this many seconds of an aligned segment boundary becomes the cut
PRONOUNCE = LONG / "pronounce.json"


class TTSError(Exception):
    """TTS refused this text (not a quota/server problem): try again or record in smaller groups."""


class TakeFailed(Exception):
    pass


# ---------- pronunciation ----------

def load_pronounce(script, path=PRONOUNCE):
    """longform/pronounce.json, then the episode's script.json "pronounce" on top. Keys starting with _ are notes."""
    table = {k: v for k, v in read_json(path).items() if not k.startswith("_")}
    extra = script.get("pronounce", {})
    if not isinstance(extra, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in extra.items()):
        raise SystemExit('script.json "pronounce" must be {"written": "spoken", ...}')
    table.update(extra)
    return table


def _ascii_letter(c):
    return c.isascii() and c.isalpha()


def _key_end(text, i, k):
    """If key `k` matches at text[i] as a word, return (end of key, end of an English plural/possessive suffix
    to skip or keep, whether that suffix is "'s" and must not be spoken); else None. Only adjacent ASCII
    letters block a match (digits and Thai letters do not: "3nm", "10GW", "ชิปAIของ")."""
    if not text.startswith(k, i):
        return None
    if _ascii_letter(k[0]) and i > 0 and _ascii_letter(text[i - 1]):
        return None
    j = i + len(k)
    if not _ascii_letter(k[-1]):
        return j, j, False
    for suf, drop in (("'s", True), ("\u2019s", True), ("s", True)):
        e = j + len(suf)
        if text.startswith(suf, j) and not (e < len(text) and _ascii_letter(text[e])):
            return j, e, drop
    if j < len(text) and _ascii_letter(text[j]):
        return None
    return j, j, False


def respell(text, table):
    """Text for TTS with respellings applied (longest key first, case-sensitive; an English key only matches
    a whole English word, optionally with a plural "s" or possessive "'s" (not spoken)) and, for each
    spoken character, the index of the original character it came from."""
    keys = sorted((k for k in table if k), key=len, reverse=True)
    out, idx, i = [], [], 0
    while i < len(text):
        for k in keys:
            m = _key_end(text, i, k)
            if m:
                j, e, drop = m
                rep = table[k]
                out.append(rep)
                idx += [i + (n * len(k)) // len(rep) for n in range(len(rep))]
                if not drop:
                    out.append(text[j:e])
                    idx += list(range(j, e))
                i = e
                break
        else:
            out.append(text[i])
            idx.append(i)
            i += 1
    return "".join(out), idx


def spoken(text, table):
    """What the narrator should say: `text` with the respellings applied (subtitles keep `text`)."""
    return respell(text, table)[0]


# ---------- takes ----------

def seg_hash(seg):
    return hashlib.sha1(json.dumps([seg["id"], seg["lines"]], ensure_ascii=False).encode()).hexdigest()[:12]


def nchars(segs):
    return sum(len("".join(s["lines"])) for s in segs)


def sane(chars, dur):
    """A take is plausible when it is 0.6-1.6x the length expected at CPS (catches cut-off and runaway TTS)."""
    return 0.6 * chars / CPS <= dur <= 1.6 * chars / CPS


def groups(segs):
    """Fallback takes: opening + first 2 chapters, then 2 chapters per take, closing with the last take."""
    head, tail = segs[0], segs[-1]
    units = [segs[k:k + 2] for k in range(1, len(segs) - 1, 2)]       # (interlude_i, ch_i)
    out = [sum(units[k:k + 2], []) for k in range(0, len(units), 2)] or [[]]
    out[0].insert(0, head)
    out[-1].append(tail)
    return out


def take_text(segs):
    """Original text of a take (lines joined by newline, segments by a blank line) and each segment's offset."""
    text, offs = "", []
    for s in segs:
        if offs:
            text += "\n\n"
        offs.append(len(text))
        text += "\n".join(s["lines"])
    return text, offs


def tts_take(text, out_wav, model=None, post=requests.post, sleep=time.sleep):
    """One Gemini TTS call with exactly one model. 429/500/503/network errors: wait 65 s, up to 12 tries, then
    stop the run (quota). Other refusals raise TTSError."""
    model = model or TTS_MODEL
    key = env("GEMINI_API_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY missing")
    body = {"contents": [{"parts": [{"text": f"{STYLE}\n\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    last = ""
    for attempt in range(1, TRIES + 1):
        try:
            r = post(url, headers={"x-goog-api-key": key}, json=body, timeout=(30, 900))
        except requests.RequestException as e:
            last = f"network error {e}"
        else:
            if r.status_code == 200:
                try:
                    part = r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]
                    pcm = base64.b64decode(part["data"])
                except (KeyError, IndexError, TypeError, ValueError):
                    raise TTSError(f"{model}: unexpected response {r.text[:300]}")
                rate = re.search(r"rate=(\d+)", part.get("mimeType", ""))
                with wave.open(str(out_wav), "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(rate.group(1)) if rate else 24000)
                    w.writeframes(pcm)
                print(f"TTS ok with {model} (try {attempt})")
                return
            last = f"HTTP {r.status_code} {r.text[:300]}"
            if r.status_code not in RETRY_CODES:
                raise TTSError(f"{model}: {last}")
        print(f"TTS {model} try {attempt}/{TRIES} failed: {last}")
        if attempt < TRIES:
            sleep(WAIT)
    raise SystemExit(f"TTS {model} failed {TRIES} times (quota? it resets 15:00 Thai time). Last error: {last}")


def record_take(segs, table, wav):
    """Record one take; a refused or implausible take is recorded once more, then TakeFailed."""
    text = spoken(take_text(segs)[0], table)
    n = nchars(segs)
    why = ""
    for attempt in (1, 2):
        try:
            tts_take(text, wav)
        except TTSError as e:
            why = str(e)
        else:
            d = duration(wav)
            if sane(n, d):
                print(f"take {segs[0]['id']}..{segs[-1]['id']}: {d:.1f} s for {n} chars")
                return
            why = f"{d:.0f} s for {n} chars (expected {0.6 * n / CPS:.0f}-{1.6 * n / CPS:.0f} s)"
        print(f"take {segs[0]['id']}..{segs[-1]['id']} attempt {attempt} not usable: {why}")
    raise TakeFailed(why)


# ---------- timing, cutting, subtitles ----------

def cut_points(text, offs, ct, sil, dur):
    """Take times where segments start: [0, b1, ..., dur]. Each boundary is the pause (silence midpoint)
    nearest to the aligned boundary (midway between the previous segment's last spoken character and the next
    segment's first) within CUT_SNAP seconds, else the aligned boundary itself."""
    cuts = [0.0]
    for k in range(1, len(offs)):
        last = offs[k] - 1
        while last > offs[k - 1] and not keep(text[last]):
            last -= 1
        a, b = ct[last], ct[offs[k]]
        est = (a + b) / 2
        near = [s for s in sil if abs(s - est) <= CUT_SNAP and a < s <= b and s > cuts[-1]]
        cut = min(near, key=lambda s: abs(s - est)) if near else est
        cuts.append(round(max(cut, cuts[-1] + 0.01), 3))
    return cuts + [round(dur, 3)]


def subs_from_ct(text, ct, dur):
    """Subtitle chunks (~48 chars, per line); each starts when its first character is spoken."""
    starts, pos = [], 0
    for line in text.split("\n"):
        words = [m.start() for m in re.finditer(r"\S+", line)]   # chunk_phrases keeps words in order
        w = 0
        for part in chunk_phrases(line, maxlen=48) if words else []:
            starts.append((ct[pos + words[w]], part))
            w += len(part.split())
        pos += len(line) + 1
    subs = []
    for k, (t, part) in enumerate(starts):
        end = starts[k + 1][0] if k + 1 < len(starts) else dur
        subs.append({"start": round(t, 3), "end": round(end, 3), "text": part})
    if subs:
        subs[-1]["end"] = round(dur, 3)
    return subs


def entry(seg, m4a, dur, text, ct):
    return {"id": seg["id"], "kind": seg["kind"], "n": seg["n"], "title": seg["title"], "voice": m4a.name,
            "hash": seg_hash(seg), "dur": round(dur, 3), "total": round(LEAD + dur + TAIL, 3),
            "text": text, "ct": [round(t, 2) for t in ct], "subs": subs_from_ct(text, ct, dur)}


def run(cmd):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True)


def encode(wav, m4a, start=None, end=None):
    af = ["-af", f"atrim={start:.3f}:{end:.3f},asetpts=PTS-STARTPTS"] if start is not None else []
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), *af, "-c:a", "aac", "-b:a", "96k", str(m4a)])


def process_take(segs, wav, table, vdir, log, require_aligned=False):
    """Time a recorded take and cut it per segment.
    Returns {"entries": timings entries, "aligned": bool, "match": share, "tail": share of the last words heard
    (None without ASR)}."""
    orig, offs = take_text(segs)
    sp, idx = respell(orig, table)
    dur, sil = duration(wav), silences(wav)
    ratio, sp_times, tail = 0.0, None, None
    try:
        words = transcribe(wav, ASR_MODEL)
        log.append(f"## {segs[0]['id']}..{segs[-1]['id']}\n" + "".join(w for w, _, _ in words).strip() + "\n")
        sp_times, ratio = spoken_times(sp, words)
        tail = tail_heard(strip_index(sp)[0], asr_stream(words)[0])
    except Exception as e:   # noqa: BLE001 - no ASR (not installed, model download failed...) -> fallback
        print(f"::warning::speech recognition failed ({type(e).__name__}: {e})")
    aligned = sp_times is not None and ratio >= MIN_MATCH
    print(f"take {segs[0]['id']}..{segs[-1]['id']}: ASR matched {ratio:.0%} of characters")
    if not aligned and require_aligned:
        raise TakeFailed(f"alignment matched only {ratio:.0%} (< {MIN_MATCH:.0%}); proportional timing over a "
                         "whole episode would drift")
    if not aligned:
        print(f"::warning::alignment matched only {ratio:.0%} (< {MIN_MATCH:.0%}) for {segs[0]['id']}..{segs[-1]['id']}: "
              "using proportional timing snapped to pauses")
        sp_times = proportional_times(sp, dur, sil)
    ct = fill(len(orig), idx, sp_times)
    skipped = [orig[a:b].replace("\n", " / ") for a, b in skipped_spans(orig, ct)] if aligned else []
    for t in skipped:
        print(f"::warning::{segs[0]['id']}..{segs[-1]['id']}: the voice skipped: {t[:80]}")
    if skipped and require_aligned:
        raise TakeFailed(f"the voice skipped {len(skipped)} stretch(es) of the script")
    cuts = cut_points(orig, offs, ct, sil, dur)
    out = []
    for k, seg in enumerate(segs):
        text = "\n".join(seg["lines"])
        a, b = cuts[k], cuts[k + 1]
        m4a = vdir / f"{seg['id']}.m4a"
        encode(wav, m4a, a, b)
        d = b - a
        rel = [min(d, max(0.0, t - a)) for t in ct[offs[k]:offs[k] + len(text)]]
        out.append(entry(seg, m4a, d, text, rel))
        print(f"{seg['id']}: {d:.1f} s")
    return {"entries": out, "aligned": aligned, "match": ratio, "tail": tail, "skipped": skipped}


def silent_entry(seg, vdir, tmp):
    text = "\n".join(seg["lines"])
    dur = len("".join(seg["lines"])) / CPS
    wav, m4a = Path(tmp) / f"{seg['id']}.wav", vdir / f"{seg['id']}.m4a"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
         "-t", f"{dur:.2f}", str(wav)])
    dur = duration(wav)
    encode(wav, m4a)
    return entry(seg, m4a, dur, text, proportional_times(text, dur, []))


def check_total(total, sample, silent):
    """Error text if the recorded total is outside 480-720 s (real episodes with real voice), else None."""
    if sample or silent or 480 <= total <= 720:
        return None
    return f"recorded voice is {total:.0f} s ({total / 60:.1f} min), outside 480-720 s: fix the script length"


def cut_off(res):
    return res["tail"] is not None and res["tail"] < TAIL_MIN


def record_episode(segs, table, vdir, tmp):
    """One take for the whole episode (recorded at most twice, and only when the first failure was a refusal or
    an implausible length). If it is refused/implausible twice, is not aligned by speech recognition (>= 50 %
    matched; proportional timing would drift over 10 minutes) or is cut off before the end of the script,
    record in groups of 2 chapters instead. A take in which speech recognition finds skipped script text (many
    characters squeezed into no time) counts as failed: the whole take falls back to groups, a group is recorded once
    more and fails the run if it skips again.
    Returns (entries, aligned, number of takes, match shares)."""
    log = []
    try:
        wav = Path(tmp) / "take1.wav"
        record_take(segs, table, wav)
        res = [process_take(segs, wav, table, vdir, log, require_aligned=True)]
        if cut_off(res[0]):
            raise TakeFailed(f"the recording stops before the end of the script "
                             f"(only {res[0]['tail']:.0%} of the last words heard)")
    except TakeFailed as e:
        print(f"::warning::one-take voice failed ({e}); recording in groups of 2 chapters")
        log.clear()
        res = []
        for k, g in enumerate(groups(segs), 1):
            wav = Path(tmp) / f"group{k}.wav"
            for attempt in (1, 2):   # a group that skips text is recorded once more
                try:
                    record_take(g, table, wav)
                except TakeFailed as e2:
                    raise SystemExit(f"voice failed for {g[0]['id']}..{g[-1]['id']}: {e2}")
                r = process_take(g, wav, table, vdir, log)
                if not r.get("skipped"):
                    break
                if attempt == 2:
                    raise SystemExit(f"voice for {g[0]['id']}..{g[-1]['id']} skipped script text twice: "
                                     + " | ".join(t[:60] for t in r["skipped"]))
                print(f"::warning::{g[0]['id']}..{g[-1]['id']} skipped text; recording it again")
            res.append(r)
            if cut_off(res[-1]):
                print(f"::warning::{g[0]['id']}..{g[-1]['id']}: the end may be missing; listen to {g[-1]['id']}.m4a")
    (vdir / "asr.txt").write_text("\n".join(log), encoding="utf-8")
    return ([e for r in res for e in r["entries"]], all(r["aligned"] for r in res), len(res),
            [round(r["match"], 3) for r in res])


def asr_preflight(tmp):
    """Run speech recognition on 1 s of silence before any TTS call, so a broken ASR install fails the run
    without spending Gemini quota (alignment would fail and every fallback take would be wasted)."""
    wav = Path(tmp) / "preflight.wav"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                    "-t", "1", str(wav)], check=True)
    try:
        transcribe(wav, ASR_MODEL)
    except Exception as e:  # noqa: BLE001
        raise SystemExit(f"speech recognition does not work ({type(e).__name__}: {e}); "
                         "fix it before recording (no Gemini call was made)")


def main():
    ep = Path(sys.argv[1]).resolve()
    silent = "--silent" in sys.argv
    script = read_json(ep / "script.json")
    table = load_pronounce(script)
    vdir = ep / "voice"
    vdir.mkdir(exist_ok=True)
    segs = segments(script)
    with tempfile.TemporaryDirectory() as tmp:
        if silent:
            out, aligned, takes, match = [silent_entry(s, vdir, tmp) for s in segs], False, 0, []
        else:
            asr_preflight(tmp)
            out, aligned, takes, match = record_episode(segs, table, vdir, tmp)
    write_json(vdir / "timings.json", {"silent": silent, "lead": LEAD, "tail": TAIL, "aligned": aligned,
                                       "takes": takes, "match": match, "segments": out})
    total = sum(s["total"] for s in out)
    print(f"voice done: {len(out)} segments, {takes} take(s), aligned={aligned}, {total / 60:.1f} min")
    err = check_total(total, bool(script.get("is_sample")), silent)
    if err:
        raise SystemExit(err)


if __name__ == "__main__":
    main()
