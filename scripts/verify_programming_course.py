from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
COURSE = "programming-languages"
source_file = ROOT / "content/courses" / (COURSE + ".json")
source = json.loads(source_file.read_text())
catalog = json.loads((ROOT / "content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
entry = next(item for item in catalog if item["id"] == COURSE)
assert entry["source_sha256"] == hashlib.sha256(source_file.read_bytes()).hexdigest()
manifest = json.loads((ROOT / "content/course-translations/manifest.json").read_text())
assert manifest["courses"][COURSE]["source_sha256"] == entry["source_sha256"]
assert len(source["parts"]) == 6
raw = (ROOT / "content/programming-shell-examples.js").read_text()
assert raw.startswith("window.knowledgeProgrammingExamples = ") and raw.rstrip().endswith(";")
data = json.loads(raw.removeprefix("window.knowledgeProgrammingExamples = ").rstrip().removesuffix(";"))
assert data["courseId"] == COURSE
chapter_ids = {chapter["id"] for chapter in entry["chapters"]}
seen = set()
counts = {language: 0 for language in ("python", "rust", "go", "typescript", "sql", "bash")}
for example in data["examples"]:
    section = example["sectionId"]
    language = example["language"]
    code = example["code"]
    assert section in chapter_ids and section not in seen
    assert language in counts and isinstance(code, str) and 0 < len(code.encode()) <= 8192
    assert len(example.get("stdin","").encode())<=4096
    assert all(package in {"numpy","pandas"} for package in example.get("requires",[]))
    assert not example.get("requires") or language=="python"
    assert not re.search(r"(?i)api[_ -]?key\s*=\s*['\"][A-Za-z0-9_-]{20,}", code)
    seen.add(section)
    counts[language] += 1
assert seen==chapter_ids
assert counts["python"]>=30 and counts["rust"]>=25 and counts["go"]>=25
assert all(n >= 4 for n in counts.values()), counts
assert all(sum(p.startswith("• ") for s in part["sections"] for p in s["paragraphs"])>=80 for part in source["parts"][:3])
print(f"{len(entry['chapters'])} programming chapters, {len(seen)} editable shell examples: {counts}; exact catalog and manifest source digests")
