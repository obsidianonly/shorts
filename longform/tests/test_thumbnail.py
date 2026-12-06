import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from thumbnail import default_spec  # noqa: E402


def test_default_spec_from_title_and_tags(tmp_path):
    s = {"title": "ถ้า Nvidia ล้ม ใครพังตาม? หุ้นเทคอเมริกาเชื่อมกันยังไง?",
         "tags": ["หุ้นอเมริกา", "NVDA", "MSFT", "ZZZZ", "AMZN", "GOOGL", "AAPL"]}
    d = default_spec(s, tmp_path)
    assert d["mood"] == "worried" and 1 <= len(d["text"]) <= 2
    assert all(len(t) <= 16 + 1 for t in d["text"]) and d["text"][-1].endswith("?")
    assert d["logos"] == ["NVDA", "MSFT", "AMZN", "GOOGL"]
