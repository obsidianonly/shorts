"""Make the Thai voice for every segment of a long-form episode.

Usage: python longform/tools/voice_long.py longform/episodes/<dir> [--silent]
Writes <dir>/voice/<segment>.m4a and <dir>/voice/timings.json. Segments whose text did not change keep their
existing voice (hash check), so a re-run after a small script edit only re-records what changed.
Env: GEMINI_API_KEY, GEMINI_VOICE, GEMINI_TTS_MODELS (see pipeline/make_video.py).
"""
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from lf_common import CPS, LEAD, TAIL, read_json, segments, write_json
from make_video import chunk_phrases, duration, silences, tts

SNAP = 1.2   # a detected pause within this many seconds of the estimated line end becomes the boundary


def seg_hash(seg):
    return hashlib.sha1(json.dumps([seg["id"], seg["lines"]], ensure_ascii=False).encode()).hexdigest()[:12]


def too_long(chars, dur):
    """True when a recording is absurdly long for its text (runaway TTS)."""
    return dur > 2 * chars / CPS + 5


def check_total(total, sample, silent):
    """Error text if the recorded total is outside 480-720 s (real episodes with real voice), else None."""
    if sample or silent or 480 <= total <= 720:
        return None
    return f"recorded voice is {total:.0f} s ({total / 60:.1f} min), outside 480-720 s: fix the script length"


def keep_segment(old_seg, seg):
    """Reuse an old timings entry but refresh metadata the hash does not cover."""
    return dict(old_seg, title=seg["title"], kind=seg["kind"], n=seg["n"])


def line_subs(lines, dur, sil):
    lens = [max(1, len(x)) for x in lines]
    tot, acc, bounds = sum(lens), 0, []
    for L in lens[:-1]:
        acc += L
        est = dur * acc / tot
        near = min(sil, key=lambda x: abs(x - est)) if sil else None
        ok = near is not None and abs(near - est) < SNAP and (not bounds or near > bounds[-1] + 0.5)
        bounds.append(near if ok else est)
    edges = [0.0] + bounds + [dur]
    subs = []
    for i, line in enumerate(lines):
        a, b = edges[i], edges[i + 1]
        parts = chunk_phrases(line, maxlen=48)
        w = [len(p) for p in parts]
        t = a
        for p, L in zip(parts, w):
            d = (b - a) * L / sum(w)
            subs.append({"start": round(t, 3), "end": round(t + d, 3), "text": p})
            t += d
    subs[-1]["end"] = round(dur, 3)
    return subs


def run(cmd):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True)


def main():
    ep = Path(sys.argv[1]).resolve()
    silent = "--silent" in sys.argv
    script = read_json(ep / "script.json")
    vdir = ep / "voice"
    vdir.mkdir(exist_ok=True)
    old = {}
    if (vdir / "timings.json").exists():
        prev = read_json(vdir / "timings.json")
        if prev.get("silent") == silent:
            old = {s["id"]: s for s in prev["segments"]}
    out = []
    for seg in segments(script):
        h = seg_hash(seg)
        m4a = vdir / f"{seg['id']}.m4a"
        if seg["id"] in old and old[seg["id"]]["hash"] == h and m4a.exists():
            print("keep", seg["id"])
            out.append(keep_segment(old[seg["id"]], seg))
            continue
        text = "\n\n".join(seg["lines"])
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "v.wav"
            if silent:
                est = len("".join(seg["lines"])) / CPS
                run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", f"{est:.2f}", str(wav)])
                sil = []
            else:
                nch = len("".join(seg["lines"]))
                for attempt in (1, 2):
                    tts(text, wav)
                    if not too_long(nch, duration(wav)):
                        break
                    print(f"{seg['id']}: voice is {duration(wav):.0f} s for {nch} chars (attempt {attempt})")
                else:
                    raise SystemExit(f"{seg['id']}: TTS ran away twice ({duration(wav):.0f} s for {nch} chars); stopping")
                sil = silences(wav)
            dur = duration(wav)
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-c:a", "aac", "-b:a", "96k", str(m4a)])
        out.append({"id": seg["id"], "kind": seg["kind"], "n": seg["n"], "title": seg["title"],
                    "voice": m4a.name, "hash": h, "dur": round(dur, 3),
                    "total": round(LEAD + dur + TAIL, 3), "subs": line_subs(seg["lines"], dur, sil)})
        print(f"{seg['id']}: {dur:.1f} s")
    write_json(vdir / "timings.json", {"silent": silent, "lead": LEAD, "tail": TAIL, "segments": out})
    total = sum(s["total"] for s in out)
    print(f"voice done: {len(out)} segments, {total / 60:.1f} min")
    err = check_total(total, bool(script.get("is_sample")), silent)
    if err:
        raise SystemExit(err)


if __name__ == "__main__":
    main()
