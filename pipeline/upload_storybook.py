"""Upload a storybook Short as PRIVATE, reusing upload_youtube.py (credit line matches the storybook music)."""
import os
import sys

import make_storybook
import upload_youtube as up

os.environ["YT_PRIVACY"] = "private"
up.pick_music = lambda script, **kw: make_storybook.music_track()

if __name__ == "__main__":
    up.main()
