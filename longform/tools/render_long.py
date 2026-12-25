"""Render a long-form episode: frame + body segments -> concat -> voice + music -> master.

Usage: python longform/tools/render_long.py longform/episodes/<dir> [--silent] [--only ch1,closing] [--reuse] [--stills ch1:5,ch1:40]
  --silent   render without voice (timings from a silent voice run)
  --only     render just these segments to build/<id>.mp4 (no final video)
  --reuse    keep a build/<id>.mp4 that already has the right length instead of rendering it again
             (L2 renders the parts on parallel machines with --only, then assembles with --reuse)
  --stills   only write review stills (build/stills/<id>_<t>.jpg) and a contact sheet build/preview.jpg
Env: LEMO_LIB (default ~/lemo-opuscar), LEMO_ANGLE (passed through to the lemo renderer).
"""
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from lf_common import LONG, ROOT, env, pick_music, read_json, segments, write_json
from make_video import duration, mouth_levels
from voice_long import seg_hash

FPS = 24
LIB = Path(env("LEMO_LIB", str(Path.home() / "lemo-opuscar")))
FONTS = sorted((ROOT / "assets" / "fonts").glob("*.ttf"))


def run(cmd, cwd=None):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True, cwd=cwd)


def offsets(tm):
    out, acc = [], 0.0
    for s in tm["segments"]:
        out.append(round(acc, 3))
        acc += s["total"]
    return out


def _ts(sec):
    sec = int(sec)
    return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def yt_chapters(tm):
    lines = []
    for s, off in zip(tm["segments"], offsets(tm)):
        if s["id"] == "opening":
            lines.append(f"{_ts(off)} เปิดตอน")
        elif s["id"].startswith("interlude"):
            lines.append(f"{_ts(off)} บทที่ {s['n']}: {s['title']}")
        elif s["id"] == "closing":
            lines.append(f"{_ts(off)} ปิดท้าย")
    return "\n".join(lines)


def voice_is_stale(script, tm):
    """True when the recorded voice does not match the current script text/segments."""
    return [seg_hash(s) for s in segments(script)] != [s["hash"] for s in tm["segments"]]


def shifted(subs, lead):
    return [{"start": round(c["start"] + lead, 3), "end": round(c["end"] + lead, 3), "text": c["text"]} for c in subs]


def page_seg(seg, lead):
    """What a page gets of one segment's timing, on the video clock (lead added): subs, plus text and
    per-character ct when the voice has them (voice v2), for LF.at."""
    out = {"subs": shifted(seg["subs"], lead)}
    if "text" in seg and "ct" in seg:
        out["text"] = seg["text"]
        out["ct"] = [round(t + lead, 3) for t in seg["ct"]]
    return out


def voice_wav(ep, seg, work):
    """Decode the segment voice to WAV padded to the segment length (lead silence + voice + tail)."""
    out = work / f"{seg['id']}.wav"
    lead_ms = int(read_json(ep / "voice" / "timings.json")["lead"] * 1000)
    src = ep / "voice" / seg["voice"]
    gain = level_gain(loudness(src))
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af",
         f"aresample=48000,volume={gain:.2f}dB,adelay={lead_ms},apad,atrim=0:{seg['total']}", "-ac", "1", str(out)])
    return out


VOICE_LUFS = -20.0   # every segment is brought to the same loudness (takes can differ by ~7 dB); mux.sh masters to -14


def loudness(path):
    """Integrated loudness (LUFS) of an audio file, or None when ffmpeg cannot measure it."""
    r = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, check=False)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else None


def level_gain(lufs, target=VOICE_LUFS, limit=12.0):
    """dB to add so a segment measured at `lufs` reaches `target` (clamped; 0 when unmeasured or silent)."""
    if lufs is None or lufs < -60:
        return 0.0
    return max(-limit, min(limit, target - lufs))


def render_frame(ep, seg, tm, script, work, silent):
    d = work / f"page_{seg['id']}"
    shutil.rmtree(d, ignore_errors=True)
    (d / "fonts").mkdir(parents=True)
    for f in (LONG / "frame").iterdir():
        shutil.copy(f, d)
    shutil.copy(ROOT / "render" / "character.js", d)
    for f in FONTS:
        shutil.copy(f, d / "fonts")
    timing = page_seg(seg, tm["lead"])
    subs = timing["subs"]
    raw = ep / "voice" / seg["voice"]
    wav = work / f"mouth_{seg['id']}.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-ac", "1", "-ar", "24000", str(wav)])
    mouth = mouth_levels(wav, seg["total"], fps=FPS, silent=silent, subs=subs)
    write_json(d / "seg.json", {"id": seg["id"], "kind": "frame", "n": seg["n"], "title": seg["title"],
                                "show_title": script["show_title"], "total": seg["total"], **timing,
                                "mouth": mouth, "fps": FPS})
    return d, ""


def in_film(script, seg):
    """Is this segment drawn by the episode's own film? Body chapters always; every segment with script "full_film"."""
    return seg["kind"] == "body" or bool(script.get("full_film"))


def film_query(script, seg):
    return f"seg={seg['id']}" if script.get("full_film") else f"ch={seg['n']}"


def check_plates(ep, tm, script, files_for=()):
    """A film of pre-rendered 3D pictures (film/plates.json, see longform/blender/README.md): the shot list must cover every
    segment it draws without a gap, and each picture of the segments in files_for must be there. Returns the problems."""
    f = ep / "film" / "plates.json"
    if not f.exists():
        return []
    shots, bad = read_json(f), []
    for seg in tm["segments"]:
        if not in_film(script, seg):
            continue
        t = 0.0
        for x in (x for x in shots if x["seg"] == seg["id"]):
            if abs(x["t0"] - t) > 0.02:
                bad.append(f"{x['id']}: starts at {x['t0']}, expected {t:.2f}")
            if x["n"] < (x["t1"] - x["t0"]) * x["fps"] - 1:
                bad.append(f"{x['id']}: {x['n']} pictures are too few for {x['t1'] - x['t0']:.2f} s")
            t = x["t1"]
            if seg["id"] in files_for:
                miss = [i for i in range(x["n"]) if not (ep / "film" / "plates" / f"{x['id']}_{i:04d}.jpg").exists()]
                if miss:
                    bad.append(f"{x['id']}: {len(miss)} of {x['n']} pictures missing (first: {miss[0]})")
        if abs(t - seg["total"]) > 0.1:
            bad.append(f"{seg['id']}: shots end at {t:.2f} s, the voice at {seg['total']:.2f} s")
    return bad


def prepare_body(ep, tm, script=None):
    script = script or {}
    film = ep / "film"
    if not (film / "index.html").exists():
        raise SystemExit(f"missing {film}/index.html (the body film)")
    lf = film / "lf"
    (lf / "fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(LONG / "frame" / "subs.js", lf)
    shutil.copy(ep / "data.json", lf / "data.json")
    for f in FONTS:
        shutil.copy(f, lf / "fonts")
    body = {s["id"]: {**{k: v for k, v in s.items() if k not in ("text", "ct")}, **page_seg(s, tm["lead"])}
            for s in tm["segments"] if in_film(script, s)}
    for s in tm["segments"]:
        if s["id"] in body:
            body[s["id"]]["q"] = film_query(script, s)
    write_json(lf / "timings.json", {"lead": tm["lead"], "segments": body})
    return film


def cuecheck(ep, fatal):
    r = subprocess.run(["node", str(Path(__file__).with_name("cuecheck.mjs")), str(ep)],
                       env={**os.environ, "LEMO_LIB": str(LIB)})
    if r.returncode == 1:
        msg = "cue check failed: a beat's spoken phrase was not found in the voice text (see above); the picture would fall back to the late subtitle estimate. Fix the `say` phrase in film/*.js"
        if fatal:
            raise SystemExit(msg)
        print("WARNING: " + msg)
    elif r.returncode:
        print(f"WARNING: cuecheck could not run (exit {r.returncode})")


def render_segment(ep, seg, tm, script, work, silent):
    if in_film(script, seg):
        page, q = prepare_body(ep, tm, script), film_query(script, seg)
    else:
        page, q = render_frame(ep, seg, tm, script, work, silent)
    out = work / f"{seg['id']}.mp4"
    cmd = ["node", str(LIB / "core" / "render" / "video.mjs"), str(page), "--fps", str(FPS), "--out", str(out)]
    if q:
        cmd += ["--q", q]
    run(cmd, cwd=LIB)
    got = duration(out)
    if abs(got - seg["total"]) > 0.5:
        raise SystemExit(f"{seg['id']}: video is {got:.2f} s, expected {seg['total']:.2f} s (check window.DUR)")
    return out


def stills(ep, tm, script, work, spec, silent):
    sdir = work / "stills"
    sdir.mkdir(parents=True, exist_ok=True)
    by_id = {s["id"]: s for s in tm["segments"]}
    shots = []
    for item in spec.split(","):
        sid, t = item.split(":")
        seg = by_id[sid]
        if in_film(script, seg):
            page, q = prepare_body(ep, tm, script), film_query(script, seg)
        else:
            page, q = render_frame(ep, seg, tm, script, work, silent)
        cmd = ["node", str(LIB / "core" / "render" / "still.mjs"), str(page), t, "--out", str(sdir), "--prefix", f"{sid}_"]
        if q:
            cmd += ["--q", q]
        run(cmd, cwd=LIB)
        shots.append(sdir / f"{sid}_{t}.jpg")
    py = LIB / ".venv" / "bin" / "python"
    run([str(py), str(LIB / "core" / "render" / "sheet.py"), str(work / "preview.jpg"), *map(str, shots), "--cols", "3"], cwd=LIB)
    if not (ep / "film" / "plates.json").exists():   # a plate film finds its phrases while the pictures are made
        cuecheck(ep, fatal=False)
    print("preview:", work / "preview.jpg")


def master(ep, tm, script, work, parts, silent):
    lst = work / "concat.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    video = work / "video.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(video)])
    T = sum(s["total"] for s in tm["segments"])
    voice = work / "voice_full.wav"
    if silent:
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{T:.3f}", str(voice)])
    else:
        wavs = [voice_wav(ep, s, work) for s in tm["segments"]]
        (work / "voice.txt").write_text("".join(f"file '{w.name}'\n" for w in wavs), encoding="utf-8")
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "voice.txt"), "-c", "copy", str(voice)])
    track = pick_music(script)
    mix = work / "mix.wav"
    if track:
        print("music:", track.name)
        fc = (f"[0:a]aresample=48000[v];[1:a]aresample=48000,volume=0.10,atrim=0:{T},afade=t=in:d=1,"
              f"afade=t=out:st={max(0, T - 3)}:d=3[m];[v][m]amix=inputs=2:duration=first:normalize=0[a]")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice), "-stream_loop", "-1", "-i", str(track),
             "-filter_complex", fc, "-map", "[a]", "-ac", "2", "-t", f"{T:.3f}", str(mix)])
    else:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(voice), "-ac", "2", "-ar", "48000", str(mix)])
    final = work / "final.mp4"
    run(["sh", str(LIB / "core" / "render" / "mux.sh"), str(video), str(mix), str(final), str(FPS), "0"], cwd=LIB)
    vd, ad = duration(video), duration(mix)
    if abs(vd - ad) > 1.0:
        raise SystemExit(f"audio {ad:.1f} s and video {vd:.1f} s differ by more than 1 s")
    fd = duration(final)
    if not script.get("is_sample") and not 480 <= fd <= 720:
        raise SystemExit(f"final video is {fd / 60:.1f} min, outside 8-12 min: not uploading")
    (work / "chapters.txt").write_text(yt_chapters(tm) + "\n", encoding="utf-8")
    print(f"done: {final} {fd / 60:.2f} min")


def main():
    ep = Path(sys.argv[1]).resolve()
    args = sys.argv[2:]
    opt = lambda k: args[args.index(k) + 1] if k in args else None  # noqa: E731
    silent = "--silent" in args
    script, tm = read_json(ep / "script.json"), read_json(ep / "voice" / "timings.json")
    if voice_is_stale(script, tm):
        raise SystemExit("voice is stale – wait for L1 (voice: commit) before approving")
    if tm["silent"] != silent:
        raise SystemExit(f"voice/timings.json silent={tm['silent']} but --silent={silent}")
    if not (LIB / "core" / "render" / "video.mjs").exists():
        raise SystemExit(f"lemo library not found at {LIB} (set LEMO_LIB)")
    work = ep / "build"
    work.mkdir(exist_ok=True)
    if opt("--stills"):
        return stills(ep, tm, script, work, opt("--stills"), silent)
    if tm.get("skipped"):
        raise SystemExit("the voice left out script text (voice/timings.json \"skipped\"): re-run L1 first – "
                         + " | ".join(x["text"][:60] for x in tm["skipped"]))
    only = set(opt("--only").split(",")) if opt("--only") else None
    parts = []
    todo = [s["id"] for s in tm["segments"] if in_film(script, s) and (not only or s["id"] in only)
            and not ("--reuse" in args and (work / f"{s['id']}.mp4").exists())]
    bad = check_plates(ep, tm, script, todo)
    if bad:
        raise SystemExit("film/plates do not match the voice:\n  " + "\n  ".join(bad))
    if not only and any(in_film(script, s) for s in tm["segments"]) and not (ep / "film" / "plates.json").exists():
        prepare_body(ep, tm, script)
        cuecheck(ep, fatal=True)
    for seg in tm["segments"]:
        if only and seg["id"] not in only:
            continue
        done = work / f"{seg['id']}.mp4"
        if "--reuse" in args and done.exists() and abs(duration(done) - seg["total"]) <= 0.5:
            print("reuse:", done.name)
            parts.append(done)
            continue
        parts.append(render_segment(ep, seg, tm, script, work, silent))
    if only:
        print("rendered:", ", ".join(p.name for p in parts))
        return
    master(ep, tm, script, work, parts, silent)


if __name__ == "__main__":
    main()
