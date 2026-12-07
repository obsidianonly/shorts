"""Upload <ep>/build/final.mp4 as a long YouTube video (private by default).

Usage: python longform/tools/upload_long.py longform/episodes/<dir> [--thumbnail PATH]
(thumbnail defaults to <dir>/build/thumbnail.jpg; set after the upload, a failure is only a warning)
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, YT_PRIVACY (default private)
Writes <ep>/youtube.json; refuses to upload the same episode twice (except samples).
"""
import sys
from pathlib import Path

from lf_common import env, music_credit, pick_music, read_json, write_json


LIMIT = 4900  # YouTube allows 5000 BYTES; keep a margin
DISCLAIMER = "⚠️ ไม่ใช่คำแนะนำการลงทุน ข้อมูลเพื่อการศึกษาเท่านั้น"


def _nbytes(t):
    return len(t.encode("utf-8"))


def trim_tags(tags, limit=500):
    """Keep tags in order while YouTube's tag budget holds: each length, +2 if it has a space, plus commas."""
    out, total = [], 0
    for t in tags[:15]:
        cost = len(t) + (2 if " " in t else 0) + (1 if out else 0)
        if total + cost > limit:
            break
        out.append(t)
        total += cost
    return out


def build_body(script, data, chapters, privacy, credit=""):
    z = "\u200b"
    title = script["title"].replace(z, "")
    tags = [t.replace(z, "") for t in script.get("tags", [])]
    head = script["description"].replace(z, "").strip()
    chap = "📖 สารบัญ\n" + chapters.replace(z, "").strip()
    tail = (credit + "\n\n" if credit else "") + DISCLAIMER + "\n\n" + " ".join("#" + t.replace(" ", "") for t in tags[:5])
    seen, src = set(), []
    for f in data.get("facts", {}).values():
        s = f.get("source", {})
        if s.get("url") and s["url"] not in seen:
            seen.add(s["url"])
            src.append(f"• {s.get('name', '')}: {s['url']}")
    src = src[:20]

    def assemble(h, srcs):
        parts = [h, chap]
        if srcs:
            parts.append("📚 แหล่งข้อมูล\n" + "\n".join(srcs))
        parts.append(tail)
        return "\n\n".join(parts)

    while src and _nbytes(assemble(head, src)) > LIMIT:
        src.pop()
    desc = assemble(head, src)
    if _nbytes(desc) > LIMIT:
        over = _nbytes(desc) - LIMIT
        h = head
        while h and _nbytes(head) - _nbytes(h) < over:
            h = h[:-1]
        desc = assemble(h.rstrip(), src)
    return {"snippet": {"title": title[:100], "description": desc, "tags": trim_tags(tags),
                        "categoryId": "25", "defaultLanguage": "th", "defaultAudioLanguage": "th"},
            "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}}


def set_thumbnail(yt, video_id, path, media_cls):
    """thumbnails().set after the upload; never fatal (the video is already up)."""
    path = Path(path)
    if not path.exists():
        print(f"no thumbnail at {path} - skipping")
        return False
    try:
        yt.thumbnails().set(videoId=video_id, media_body=media_cls(str(path), mimetype="image/jpeg")).execute()
        print("thumbnail set:", path)
        return True
    except Exception as e:  # noqa: BLE001
        print(f"::warning::thumbnail not set ({e}); set it by hand in YouTube Studio")
        return False


def main():
    args = sys.argv[1:]
    thumb = None
    if "--thumbnail" in args:
        i = args.index("--thumbnail")
        thumb = args[i + 1]
        del args[i:i + 2]
    ep = Path(args[0])
    script = read_json(ep / "script.json")
    done = ep / "youtube.json"
    tm = ep / "voice" / "timings.json"
    if not script.get("is_sample") and tm.exists() and read_json(tm).get("silent"):
        print("::error::refusing to upload: voice/timings.json is silent (no Gemini voice). Set GEMINI_API_KEY and re-run L1.")
        sys.exit(1)
    if done.exists() and not script.get("is_sample"):
        print("already uploaded:", read_json(done))
        return
    if not env("YT_REFRESH_TOKEN"):
        print("::warning::YouTube secrets not set - skipping upload")
        return
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds = Credentials(None, refresh_token=env("YT_REFRESH_TOKEN"), client_id=env("YT_CLIENT_ID"),
                        client_secret=env("YT_CLIENT_SECRET"), token_uri="https://oauth2.googleapis.com/token",
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    chapters = (ep / "build" / "chapters.txt").read_text(encoding="utf-8")
    body = build_body(script, read_json(ep / "data.json"), chapters, env("YT_PRIVACY", "private"),
                      music_credit(pick_music(script)))   # same pick as render_long
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(ep / "build" / "final.mp4"), mimetype="video/mp4",
                                                        chunksize=16 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"uploaded {int(status.progress() * 100)}%")
    info = {"video_id": resp["id"], "url": f"https://youtu.be/{resp['id']}",
            "privacy": body["status"]["privacyStatus"], "title": body["snippet"]["title"]}
    write_json(done, info)
    print("UPLOADED:", info["url"])
    set_thumbnail(yt, resp["id"], thumb or ep / "build" / "thumbnail.jpg", MediaFileUpload)


if __name__ == "__main__":
    main()
