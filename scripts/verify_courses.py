import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
LIMITS = [
    ("harness.js", "window.knowledgeHarness = ", 45, 4),
    ("ai-agents.js", "window.knowledgeAgents = ", 54, 3),
]

def read_assignment(filename, prefix):
    text = (ROOT / "content" / filename).read_text(encoding="utf-8").rstrip()
    if not text.startswith(prefix) or not text.endswith(";"):
        raise ValueError(f"Invalid content assignment: {filename}")
    return json.loads(text[len(prefix):-1])

def verify_course(filename, prefix, expected_sections, expected_labs):
    course = read_assignment(filename, prefix)
    sections = [section for part in course["parts"] for section in part["sections"]]
    assert len(sections) == expected_sections
    assert len(course["labs"]) == expected_labs
    total_links = 0
    for index, section in enumerate(sections, 1):
        assert section["title"].startswith(f"{index}. ")
        assert len(section["paragraphs"]) >= 4
        assert all(isinstance(p, str) and p.strip() for p in section["paragraphs"])
        assert section["sources"]
        for title, url in section["sources"]:
            assert title.strip() and urlsplit(url).scheme == "https"
            total_links += 1
    for title, url in course["videos"]:
        assert title.strip()
        assert urlsplit(url).scheme == "https" and urlsplit(url).hostname == "www.youtube.com"
    for lab in course["labs"]:
        assert lab["intro"] and lab["explain"] and lab["code"]
        if lab["id"] == "harness-release":
            continue
        result = subprocess.run([sys.executable, "-c", lab["code"]], capture_output=True, text=True, timeout=20)
        if result.returncode:
            raise RuntimeError(f"{lab['id']}: {result.stderr}")
        print(f"{lab['id']}: {result.stdout.strip()}")
    print(f"{filename}: {len(sections)} chapters, {total_links} source links, {len(course['videos'])} video links")

def main():
    for item in LIMITS:
        verify_course(*item)
    original = read_assignment("fine-tuning.js", "window.knowledgeFineTuningMarkup = ")
    assert hashlib.sha256(original.encode()).hexdigest() == "a40ce7f5103dd9a8a1aa77ed7ca7de4d96af259edaecbd5f00bfde7ecc47398b"
    assert len(re.findall(r"<(p|h[1-6]|pre)(?:\s[^>]*)?>", original)) == 1307
    print("Original Fine-tuning source unchanged")

if __name__ == "__main__":
    main()
