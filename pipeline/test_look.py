"""Tests for theme choice, music per theme and the hook rule. Run: python3 -m unittest pipeline/test_look.py"""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import look  # noqa: E402
from common import pick_music  # noqa: E402
import validate_script  # noqa: E402


class PickThemeTest(unittest.TestCase):
    def test_pattern_to_theme(self):
        cfg = {"look": "themed"}
        self.assertEqual(look.pick_theme({"pattern": "mystery"}, cfg), "dossier")
        self.assertEqual(look.pick_theme({"pattern": "twist"}, cfg), "popart")
        self.assertEqual(look.pick_theme({"pattern": "domino"}, cfg), "newsdesk")

    def test_no_or_unknown_pattern_is_newsdesk(self):
        self.assertEqual(look.pick_theme({}, {"look": "themed"}), "newsdesk")
        self.assertEqual(look.pick_theme({"pattern": "recap"}, {"look": "themed"}), "newsdesk")

    def test_classic_switch(self):
        self.assertEqual(look.pick_theme({"pattern": "mystery"}, {"look": "classic"}), "classic")

    def test_missing_config_means_themed(self):
        self.assertEqual(look.read_config(Path("/nonexistent/config.json")), {"look": "themed"})

    def test_fallbacks(self):
        self.assertEqual(look.fallbacks("dossier"), ["dossier", "newsdesk", "classic"])
        self.assertEqual(look.fallbacks("popart"), ["popart", "newsdesk", "classic"])
        self.assertEqual(look.fallbacks("newsdesk"), ["newsdesk", "classic"])
        self.assertEqual(look.fallbacks("classic"), ["classic"])


class MusicTest(unittest.TestCase):
    def test_theme_list_is_used_when_files_exist(self):
        with tempfile.TemporaryDirectory() as d:
            for n in ["a.mp3", "b.mp3", "c.mp3"]:
                (Path(d) / n).write_bytes(b"x")
            old = dict(look.THEME_MUSIC)
            try:
                look.THEME_MUSIC["dossier"] = ["b.mp3"]
                self.assertEqual(pick_music({"date": "2026-12-10"}, Path(d), theme="dossier").name, "b.mp3")
                look.THEME_MUSIC["dossier"] = ["missing.mp3"]  # none present -> any track
                self.assertIsNotNone(pick_music({"date": "2026-12-10"}, Path(d), theme="dossier"))
            finally:
                look.THEME_MUSIC.clear(); look.THEME_MUSIC.update(old)

    def test_every_listed_track_exists(self):
        music = Path(__file__).resolve().parent.parent / "assets" / "music"
        for theme, names in look.THEME_MUSIC.items():
            for n in names:
                self.assertTrue((music / n).exists(), f"{theme}: {n} missing")


class HookRuleTest(unittest.TestCase):
    def test_first_phrase_length_ignores_combining_marks(self):
        self.assertEqual(validate_script.hook_first_phrase_len("ข่าวดีแท้ๆ ทำไมหุ้นร่วง?"), 7)
        self.assertEqual(validate_script.hook_first_phrase_len("ทำไม? หุ้นร่วง"), 4)

    def test_long_first_phrase_is_reported(self):
        errs = validate_script.hook_errors(0, {"type": "hook", "narration": "ก" * 40 + " ทำไม"})
        self.assertEqual(len(errs), 1)
        self.assertIn("max 25", errs[0])
        self.assertEqual(validate_script.hook_errors(0, {"type": "hook", "narration": "หุ้นร่วงหนัก ทำไม?"}), [])


class FallbackTest(unittest.TestCase):
    def _runner(self, bad):
        import subprocess
        def run(cmd):
            import json
            theme = json.loads(Path(cmd[2]).read_text())["theme"]
            if theme in bad:
                raise subprocess.CalledProcessError(1, cmd)
        return run

    def test_falls_back_in_order(self):
        import make_video
        with tempfile.TemporaryDirectory() as d:
            used = make_video.render_with_fallback({"x": 1}, Path(d), ["dossier", "newsdesk", "classic"], self._runner({"dossier"}))
            self.assertEqual(used, "newsdesk")
            used = make_video.render_with_fallback({"x": 1}, Path(d), ["popart", "newsdesk", "classic"], self._runner({"popart", "newsdesk"}))
            self.assertEqual(used, "classic")
            with self.assertRaises(SystemExit):
                make_video.render_with_fallback({}, Path(d), ["classic"], self._runner({"classic"}))


if __name__ == "__main__":
    unittest.main()
