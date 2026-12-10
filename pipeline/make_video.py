"""Build the final short from episodes/<date>/script.json.

Steps: Gemini TTS voice -> scene/subtitle timing -> Playwright render -> mix voice + music.
Usage: python pipeline/make_video.py episodes/2026-11-27 [--silent] [--theme dossier|popart|newsdesk|classic]
The look comes from config.json + the story pattern (pipeline/look.py); a theme that fails falls back to newsdesk, then classic.
Env: GEMINI_API_KEY, GEMINI_TTS_MODELS (comma list), GEMINI_VOICE
"""
import base64
import random
import re
import subprocess
import sys
import time
import wave
from pathlib import Path

import requests

import look
from common import ROOT, env, logo_file, pick_music, read_json, write_json

VOICE = env("GEMINI_VOICE", "Charon")
MODELS = env("GEMINI_TTS_MODELS", "gemini-2.5-flash-preview-tts,gemini-2.5-flash-tts,gemini-3.1-flash-tts-preview").split(",")
STYLE = ("อ่านเป็นภาษาไทยด้วยเสียงผู้ชาย โทนเล่าเรื่องสนุก ฟังสบาย เหมือนพิธีกรสารคดีสั้น "
         "พูดกระชับ จังหวะค่อนข้างเร็ว และหยุดสั้น ๆ ระหว่างแต่ละย่อหน้า:")
TAIL = 0.7   # seconds of silence kept at the end
LEAD = 0.25  # voice starts slightly after the first frame


def logo_background(path):
    """Dark paper behind logos that are mostly white/light, white paper otherwise."""
    from PIL import Image
    im = Image.open(path).convert("RGBA").resize((64, 64))
    px = [(r, g, b) for r, g, b, a in (im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()) if a > 128]
    if not px:
        return "var(--white)"
    lum = sum(0.299 * r + 0.587 * g + 0.114 * b for r, g, b in px) / len(px)
    return "var(--ink)" if lum > 215 else "var(--white)"


def run(cmd):
    print("+", " ".join(map(str, cmd)))
    subprocess.run(cmd, check=True)


def tts(text, out_wav):
    key = env("GEMINI_API_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY missing")
    body = {"contents": [{"parts": [{"text": f"{STYLE}\n\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    last = None
    for model in [m.strip() for m in MODELS if m.strip()]:
        for attempt in range(4):
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                              headers={"x-goog-api-key": key}, json=body, timeout=180)
            if r.status_code == 200:
                try:
                    data = r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
                except (KeyError, IndexError):
                    last = f"{model}: unexpected response {r.text[:300]}"
                    break
                pcm = base64.b64decode(data)
                with wave.open(str(out_wav), "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
                print("TTS ok with", model)
                return
            last = f"{model}: HTTP {r.status_code} {r.text[:300]}"
            print("TTS failed:", last)
            if r.status_code in (429, 500, 503):
                time.sleep(30 * (attempt + 1))
                continue
            break  # 400/403/404 -> try next model
    raise SystemExit(f"TTS failed on all models. Last error: {last}")


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def silences(path):
    p = subprocess.run(["ffmpeg", "-i", str(path), "-af", "silencedetect=noise=-32dB:d=0.25", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", p.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    return [((s + e) / 2) for s, e in zip(starts, ends)]


def mouth_levels(wav_path, total, fps=30, silent=False, subs=None):
    """Mouth opening per video frame (0 closed .. 3 wide) from the loudness of the voice track."""
    import array
    n = int(total * fps) + 1
    if silent:  # no real voice: flap the mouth while subtitles show (preview only)
        lv = [0] * n
        for sb in subs or []:
            for f in range(int(sb["start"] * fps), min(n, int(sb["end"] * fps))):
                lv[f] = (1, 2, 3, 2, 1, 0)[f % 6]
        return lv
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        a = array.array("h", w.readframes(w.getnframes()))
    hop = sr // fps
    rms = []
    for f in range(n):
        start = int((f / fps - LEAD) * sr)
        if start < 0 or start >= len(a):
            rms.append(0.0)
            continue
        seg = a[start:start + hop]
        rms.append((sum(x * x for x in seg) / max(1, len(seg))) ** 0.5)
    loud = sorted(r for r in rms if r > 0)
    ref = loud[int(len(loud) * 0.9)] if loud else 1.0
    lv, prev = [], 0
    for r in rms:
        x = r / ref if ref else 0
        cur = 0 if x < 0.12 else 1 if x < 0.35 else 2 if x < 0.7 else 3
        if abs(cur - prev) > 1:  # avoid jumping closed <-> wide in one frame
            cur = prev + (1 if cur > prev else -1)
        lv.append(cur)
        prev = cur
    return lv


def chunk_phrases(text, maxlen=26):
    words = text.split()
    chunks, cur = [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > maxlen:
            chunks.append(cur); cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        chunks.append(cur)
    return chunks or [text]


def timing(scenes, voice_len, sil):
    n = len(scenes)
    lens = [max(1, len(s["narration"])) for s in scenes]
    tot = sum(lens)
    # expected boundaries (proportional), snapped to nearest detected pause
    bounds, acc = [], 0
    for L in lens[:-1]:
        acc += L
        est = voice_len * acc / tot
        near = min(sil, key=lambda x: abs(x - est)) if sil else None
        b = near if near is not None and abs(near - est) < 1.6 and (not bounds or near > bounds[-1] + 0.8) else est
        bounds.append(b)
    edges = [0.0] + bounds + [voice_len]
    total = LEAD + voice_len + TAIL
    sc = []
    for i in range(n):
        start = 0.0 if i == 0 else LEAD + edges[i]
        end = total if i == n - 1 else LEAD + edges[i + 1]
        sc.append({"start": round(start, 3), "end": round(end, 3)})
    subs = []
    for i, s in enumerate(scenes):
        a, b = LEAD + edges[i], LEAD + edges[i + 1]
        parts = chunk_phrases(s["narration"])
        w = [len(p) for p in parts]
        t = a
        for p, L in zip(parts, w):
            d = (b - a) * L / sum(w)
            subs.append({"start": round(t, 3), "end": round(t + d, 3), "text": p})
            t += d
    return {"scenes": sc, "subs": subs, "total": round(total, 3)}


def render_with_fallback(show, work, themes, runner=None):
    """Render the silent video with the first theme that works; returns the theme used."""
    runner = runner or run
    last = None
    for k, theme in enumerate(themes):
        show["theme"] = theme
        write_json(work / "show.json", show)
        try:
            runner(["node", str(ROOT / "render" / "render.js"), str(work / "show.json"), str(work / "video_silent.mp4")])
            print("look:", theme)
            return theme
        except subprocess.CalledProcessError as e:
            last = e
            if k + 1 < len(themes):
                print(f"::warning::theme {theme} failed ({e}) - falling back to {themes[k + 1]}")
    raise SystemExit(f"render failed with every theme {themes}: {last}")


def main():
    ep = Path(sys.argv[1]).resolve()
    silent = "--silent" in sys.argv
    script = read_json(ep / "script.json")
    scenes = script["scenes"]
    work = ep / "build"
    work.mkdir(exist_ok=True)
    voice = work / "voice.wav"
    if silent:
        est = sum(len(s["narration"]) for s in scenes) / 12.0
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{est:.2f}", str(voice)])
    else:
        # blank line between scenes encourages a pause we can detect
        text = "\n\n".join(s["narration"] for s in scenes)
        chars = sum(len(s["narration"]) for s in scenes)
        max_len = chars / 8.0  # normal pace is ~12 chars/s; slower than 8 means a glitched take
        for take in range(1, 4):
            tts(text, voice)
            vlen = duration(voice)
            if vlen <= max_len:
                break
            print(f"::warning::voice take {take} is {vlen:.1f} s for {chars} chars "
                  f"(limit {max_len:.1f} s) - generating it again")
    vlen = duration(voice)
    tm = timing(scenes, vlen, [] if silent else silences(voice))
    print("voice", round(vlen, 2), "s; video", tm["total"], "s")
    if not silent and not 55 <= tm["total"] <= 95:
        print(f"::warning::video is {tm['total']:.1f} s, outside the 60-90 s target")
    if tm["total"] > 120:
        raise SystemExit(f"video too long ({tm['total']:.1f} s) - shorten the script")
    tickers = set()
    for s in scenes:
        if s.get("ticker"):
            tickers.add(s["ticker"])
        for it in (s.get("items", []) or []) + (s.get("nodes", []) or []) + [s.get("from") or {}]:
            if isinstance(it, dict) and it.get("ticker"):
                tickers.add(it["ticker"])
    logos = {t: logo_file(t).as_uri() for t in tickers if logo_file(t)}
    logo_bg = {t: logo_background(logo_file(t)) for t in logos}
    channel = ROOT / "assets" / "channel.png"
    theme = sys.argv[sys.argv.index("--theme") + 1] if "--theme" in sys.argv else look.pick_theme(script, look.read_config())
    themes = look.fallbacks(theme)
    mouth = mouth_levels(voice, tm["total"], silent=silent, subs=tm["subs"]) if "classic" in themes else []
    show = {"script": script, "timing": tm, "mouth": mouth, "logos": logos, "logo_bg": logo_bg, "channel": channel.as_uri() if channel.exists() else None}
    silent_mp4 = work / "video_silent.mp4"
    used = render_with_fallback(show, work, themes)

    final = ep / "final.mp4"
    track = pick_music(script, theme=used)
    T = tm["total"]
    vf = f"adelay={int(LEAD * 1000)}|{int(LEAD * 1000)},apad,atrim=0:{T}"
    if track:
        print("music:", track.name)
        fc = (f"[1:a]aresample=44100,{vf}[v];"
              f"[2:a]aresample=44100,volume=0.13,atrim=0:{T},afade=t=in:d=0.5,afade=t=out:st={max(0, T - 1.5)}:d=1.5[m];"
              f"[v][m]amix=inputs=2:duration=first:normalize=0[a]")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent_mp4), "-i", str(voice), "-stream_loop", "-1", "-i", str(track),
             "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(T), str(final)])
    else:
        print("no music in assets/music - voice only")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent_mp4), "-i", str(voice), "-filter_complex", f"[1:a]aresample=44100,{vf}[a]",
             "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(T), str(final)])
    print("done:", final, round(duration(final), 2), "s")


if __name__ == "__main__":
    main()
