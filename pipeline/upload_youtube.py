"""Upload episodes/<date>/final.mp4 to YouTube (private by default).

Usage: python pipeline/upload_youtube.py episodes/2026-11-27
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, YT_PRIVACY (private|unlisted|public, default private)
Writes episodes/<date>/youtube.json so the same episode is never uploaded twice.
"""
import sys
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

from common import env, music_credit, pick_music, read_json, write_json


def main():
    ep = Path(sys.argv[1])
    done = ep / "youtube.json"
    if done.exists() and not read_json(ep / "script.json").get("is_sample"):
        print("already uploaded:", read_json(done))
        return
    s = read_json(ep / "script.json")
    if not env("YT_REFRESH_TOKEN"):
        print("::warning::YouTube secrets not set yet - skipping upload (see SETUP.md step 3 and 5)")
        return
    creds = Credentials(None, refresh_token=env("YT_REFRESH_TOKEN"), client_id=env("YT_CLIENT_ID"),
                        client_secret=env("YT_CLIENT_SECRET"), token_uri="https://oauth2.googleapis.com/token",
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    title = s["title"][:100]
    desc = s["description"]
    srcs = [x for x in s.get("sources", []) if x.get("url")]
    desc += "\n\n📚 แหล่งข้อมูล"
    for x in srcs[:6]:
        desc += f"\n• {x.get('name', '')}: {x['url']}"
    desc += "\n• ตัวเลขราคาและงบการเงิน: Yahoo Finance, Finnhub, SEC EDGAR (ตรวจซ้ำ 2 แหล่ง)"
    if "ไม่ใช่คำแนะนำการลงทุน" not in desc:
        desc += "\n\n⚠️ ไม่ใช่คำแนะนำการลงทุน ข้อมูลเพื่อการศึกษาเท่านั้น"
    credit = music_credit(pick_music(s))   # same pick as make_video; some licences require a credit line
    if credit and credit not in desc:
        desc += "\n\n" + credit
    tags = " ".join("#" + t.replace(" ", "") for t in s.get("tags", [])[:6])
    if "#shorts" not in desc.lower():
        desc += "\n\n" + tags + (" #shorts" if "shorts" not in tags.lower() else "")
    body = {"snippet": {"title": title, "description": desc[:4900], "tags": s.get("tags", [])[:15], "categoryId": "25",
                        "defaultLanguage": "th", "defaultAudioLanguage": "th"},
            "status": {"privacyStatus": env("YT_PRIVACY", "private"), "selfDeclaredMadeForKids": False}}
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(ep / "final.mp4"), mimetype="video/mp4", chunksize=-1, resumable=True))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"uploaded {int(status.progress() * 100)}%")
    info = {"video_id": resp["id"], "url": f"https://youtube.com/shorts/{resp['id']}", "privacy": body["status"]["privacyStatus"], "title": title}
    write_json(done, info)
    print("UPLOADED:", info["url"])


if __name__ == "__main__":
    main()
