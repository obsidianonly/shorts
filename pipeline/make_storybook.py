"""Storybook Short: flat folk-tale vector scenes (render/storybook/), Gemini voice, Thai subtitles.

Usage: python pipeline/make_storybook.py storybook/<folder> [--silent]
script.json: title, description, tags, sources, voice_style, scenes[{art, narration}] where narration
phrases are split by "|" (each phrase = one subtitle). Writes <folder>/final.mp4 and build/ stills.
Env: GEMINI_API_KEY (same as the daily Shorts).
"""
import os
import subprocess
import sys
from pathlib import Path

import make_video as mv
from common import ROOT, read_json, write_json

MUSIC = "Dan Henig - Eternal Garden.mp3"
mv.chunk_phrases = lambda text, maxlen=26: [p.strip() for p in text.split("|") if p.strip()]


def music_track():
    p = ROOT / "assets" / "music" / MUSIC
    return p if p.exists() else None


def main():
    ep = Path(sys.argv[1]).resolve()
    silent = "--silent" in sys.argv
    script = read_json(ep / "script.json")
    scenes = script["scenes"]
    work = ep / "build"
    work.mkdir(exist_ok=True)
    voice = work / "voice.wav"
    chars = sum(len(s["narration"].replace("|", "")) for s in scenes)
    if silent:
        mv.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{chars / 12.0:.2f}", str(voice)])
    else:
        if script.get("voice_style"):
            mv.STYLE = script["voice_style"]
        text = "\n\n".join(s["narration"].replace("|", " ") for s in scenes)
        for take in range(1, 4):
            mv.tts(text, voice)
            if mv.duration(voice) <= chars / 7.0:
                break
            print(f"::warning::voice take {take} too slow - generating again")
    vlen = mv.duration(voice)
    tm = mv.timing(scenes, vlen, [] if silent else mv.silences(voice))
    print("voice", round(vlen, 2), "s; video", tm["total"], "s")
    show = {"script": script, "timing": tm, "page": "storybook.html", "theme": "storybook", "fonts": ["700 40px Kanit"]}
    write_json(work / "show.json", show)
    stills = ",".join(str(round((s["start"] + s["end"]) / 2, 2)) for s in tm["scenes"])
    env = dict(os.environ, PREVIEW_AT=stills)
    silent_mp4 = work / "video_silent.mp4"
    subprocess.run(["node", str(ROOT / "render" / "render.js"), str(work / "show.json"), str(silent_mp4)], check=True, env=env)
    final = ep / "final.mp4"
    T, L = tm["total"], int(mv.LEAD * 1000)
    vf = f"adelay={L}|{L},apad,atrim=0:{T}"
    track = music_track()
    if track:
        fc = (f"[1:a]aresample=44100,{vf}[v];[2:a]aresample=44100,volume=0.14,atrim=0:{T},afade=t=in:d=0.8,afade=t=out:st={max(0, T - 2)}:d=2[m];"
              f"[v][m]amix=inputs=2:duration=first:normalize=0[a]")
        mv.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent_mp4), "-i", str(voice), "-stream_loop", "-1", "-i", str(track),
                "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(T), str(final)])
    else:
        mv.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent_mp4), "-i", str(voice), "-filter_complex", f"[1:a]aresample=44100,{vf}[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(T), str(final)])
    print("done:", final, round(mv.duration(final), 2), "s")


if __name__ == "__main__":
    main()
