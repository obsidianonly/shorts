"""Upload <ep>/build/final.mp4 as a long YouTube video (private by default).

Usage: python longform/tools/upload_long.py longform/episodes/<dir>
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, YT_PRIVACY (default private)
Writes <ep>/youtube.json; refuses to upload the same episode twice (except samples).
"""
import sys
from pathlib import Path

from lf_common import env, read_json, write_json


LIMIT = 4900  # YouTube allows 5000 BYTES; keep a margin
DISCLAIMER = "⚠️ ไม่ใช่คำแนะนำการลงทุน ข้อมูลเพื่อการศึกษาเท่านั้น"


def _nbytes(t):
    return len(t.encode("utf-8"))


def build_body(script, data, chapters, privacy):
    z = "\u200b"
    title = script["title"].replace(z, "")
    tags = [t.replace(z, "") for t in script.get("tags", [])]
    head = script["description"].replace(z, "").strip()
    chap = "📖 สารบัญ\n" + chapters.strip()
    tail = DISCLAIMER + "\n\n" + " ".join("#" + t.replace(" ", "") for t in tags[:5])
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
    return {"snippet": {"title": title[:100], "description": desc, "tags": tags[:15],
                        "categoryId": "25", "defaultLanguage": "th", "defaultAudioLanguage": "th"},
            "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}}


def main():
    ep = Path(sys.argv[1])
    script = read_json(ep / "script.json")
    done = ep / "youtube.json"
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
    body = build_body(script, read_json(ep / "data.json"), chapters, env("YT_PRIVACY", "private"))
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


if __name__ == "__main__":
    main()
