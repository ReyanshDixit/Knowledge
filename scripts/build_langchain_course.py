from pathlib import Path
import argparse
import hashlib
import json
import re
from build_supplemental_catalog import CATALOG_PATH, catalog_bytes

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "content/courses/langchain-ecosystem"
ID = "langchain-ecosystem"
PARTS = [
    (1, 8, "Foundations", "Foundations: shuruaat"),
    (9, 14, "Building blocks and tracing basics", "Building blocks aur tracing ki shuruaat"),
    (15, 18, "Agents and state graphs", "Agents aur state graphs"),
    (19, 23, "Observability and evaluation", "Observability aur evaluation"),
    (24, 28, "Advanced engineering and production", "Advanced engineering aur production"),
]
LANGUAGES = ("en", "hi-Latn")
TITLE = {locale: "LangChain Ecosystem" for locale in LANGUAGES}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def serialized(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def compile_course(root=ROOT):
    course = root / COURSE.relative_to(ROOT)
    entries = []
    artifacts = {}
    for n in range(1, 29):
        key = f"{n:02}"
        path = course / "chapters" / (key + ".json")
        raw = path.read_bytes()
        d = json.loads(raw)
        assert d["number"] == n and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", d["slug"]), key
        assert set(d["title"]) == set(LANGUAGES) and set(d["paragraphs"]) == set(LANGUAGES)
        assert all(nonempty(x) for x in d["title"].values())
        assert 6 <= len(d["paragraphs"]["en"]) <= 9
        assert len(d["paragraphs"]["en"]) == len(d["paragraphs"]["hi-Latn"])
        assert all(nonempty(p) and len(p.split()) >= 12 for loc in LANGUAGES for p in d["paragraphs"][loc]), key
        assert d["sources"] and all(isinstance(s, list) and len(s) == 2 and nonempty(s[0]) and s[1].startswith("https://") for s in d["sources"]), key
        mermaid = d["diagram"]["mermaid"].strip()
        ascii_diagram = d["diagram"]["ascii"].strip()
        assert mermaid.startswith(("flowchart ", "graph ", "sequenceDiagram", "stateDiagram")), key
        assert nonempty(ascii_diagram)
        lab = d["lab"]
        assert set(lab["goal"]) == set(LANGUAGES) and all(nonempty(x) for x in lab["goal"].values())
        assert nonempty(lab["expected"]) and "mock" in lab["expected"].lower(), key
        assert isinstance(lab["optional_install"], str) and isinstance(lab["optional_command"], str)
        assert bool(lab["optional_install"]) == bool(lab["optional_command"]), key
        lab_path = course / "labs" / (key + ".py")
        code = lab_path.read_text(encoding="utf-8")
        assert 0 < len(code.splitlines()) <= 200 and len(code.encode()) <= 8192, key
        assert "assert " in code, key
        diagram_path = course / "diagrams" / (key + ".md")
        diagrams = f"# {d['title']['en']}\n\n```mermaid\n{mermaid}\n```\n\n```text\n{ascii_diagram}\n```\n"
        artifacts[diagram_path] = diagrams.encode()
        artifacts[course / "diagrams" / (key + ".mmd")] = (mermaid + "\n").encode()
        artifacts[course / "diagrams" / (key + ".txt")] = (ascii_diagram + "\n").encode()
        entries.append((d, code))
    assert len({d["slug"] for d, _ in entries}) == 28

    def parts(locale):
        return [
            {"title": en if locale == "en" else hi, "sections": [
                {"title": f"{d['number']}. {d['title'][locale]}", "paragraphs": d["paragraphs"][locale], "sources": d["sources"],
                 "chapter_id": f"langchain-{d['number']:02}", "slug": d["slug"]}
                for d, _ in entries if start <= d["number"] <= end
            ]}
            for start, end, en, hi in PARTS
        ]

    def intro(d, locale):
        key = f"{d['number']:02}"
        if locale == "en":
            return f"Mobile quick-start: Python 3.10+ required; no pip installation for the default mock. From this course directory run python labs/{key}.py. On Colab use %run labs/{key}.py after opening the file; on Pydroid open the script and Run; in Termux install python then run it; on Replit select Python and run the file. All examples are synthetic. Expected local output: " + d["lab"]["expected"]
        return f"Mobile quick-start: Python 3.10+ chahiye; default mock ke liye pip install nahi chahiye. Course directory se python labs/{key}.py run karo. Colab mein file open karke %run labs/{key}.py; Pydroid mein script open karke Run; Termux mein python install karke run; Replit mein Python select karke file run karo. Sab examples synthetic hain. Expected local output: " + d["lab"]["expected"]

    def lab(d, code, locale):
        key = f"{d['number']:02}"
        options = d["lab"]
        explain = [options["goal"][locale], "Default mock runs without API keys. Verify the exact output and read the assertions." if locale == "en" else "Default mock bina API keys run hota hai. Exact output verify karo aur assertions padho."]
        if options["optional_command"]:
            prefix = "Optional framework/SDK mode (native Python only; not part of offline browser shell): " if locale == "en" else "Optional framework/SDK mode (sirf native Python; offline browser shell ka part nahi): "
            explain.append(prefix + options["optional_install"] + " ; " + options["optional_command"])
        return {"id": f"langchain-lab-{key}", "title": d["title"][locale], "intro": intro(d, locale),
                "code": code, "explain": explain, "expected": options["expected"], "optional_install": options["optional_install"],
                "optional_command": options["optional_command"], "path": f"labs/{key}.py"}

    source = {"title": TITLE["en"], "language": "en", "parts": parts("en"), "labs": [lab(d, c, "en") for d, c in entries], "videos": []}
    source_path = course / "course.json"
    source_bytes = serialized(source)
    artifacts[source_path] = source_bytes
    pack = {"course": ID, "target": "hi-Latn", "source_sha256": digest(source_bytes), "title": TITLE["hi-Latn"],
            "parts": parts("hi-Latn"), "labs": [{k: v for k, v in lab(d, c, "hi-Latn").items() if k in {"id", "title", "intro", "explain"}} for d, c in entries]}
    pack_path = course / "hi-Latn.json"
    artifacts[pack_path] = serialized(pack)

    assessment = root / "eval/langchain-ecosystem-assessment.md"
    if assessment.is_file():
        artifacts[course / "assessment.md"] = assessment.read_text(encoding="utf-8").replace("../content/courses/langchain-ecosystem/labs/capstone.py", "labs/capstone.py").encode()
    for svg in (course / "diagrams").glob("*.svg"):
        artifacts[svg] = svg.read_bytes()
    for source_path in (course / "chapters").glob("*.json"):
        artifacts.setdefault(source_path, source_path.read_bytes())
    for source_path in (course / "labs").glob("*.py"):
        artifacts.setdefault(source_path, source_path.read_bytes())

    metadata = {"version": 1, "id": ID, "scope": "supplemental", "title": TITLE,
                "source_path": "course.json", "source_sha256": digest(source_bytes),
                "translation_path": {"hi-Latn": "hi-Latn.json"},
                "ready": list(LANGUAGES), "chapters": [
                    {"number": d["number"], "id": f"langchain-{d['number']:02}", "slug": d["slug"], "title": d["title"],
                     "diagram": f"diagrams/{d['number']:02}.svg", "diagram_source": f"diagrams/{d['number']:02}.md",
                     "lab": f"labs/{d['number']:02}.py"} for d, _ in entries],
                "hashes": {p.relative_to(course).as_posix(): digest(b) for p,b in sorted(artifacts.items(),key=lambda x:x[0].as_posix())}}
    artifacts[course / "manifest.json"] = serialized(metadata)
    return artifacts, metadata


def parent_manifest(root, metadata):
    path = root / "content/course-translations/manifest.json"
    original = read_json(path)
    original.setdefault("supplemental_courses", {})[ID] = {
        "source_sha256": metadata["source_sha256"], "ready": metadata["ready"],
        "manifest": "content/courses/langchain-ecosystem/manifest.json",
        "catalog": CATALOG_PATH,
        "chapter_count": len(metadata["chapters"]),
        "coverage": {locale: {"complete_chapters": len(metadata["chapters"]), "total_chapters": len(metadata["chapters"])} for locale in metadata["ready"]},
        "packs": {"en": "content/courses/langchain-ecosystem/" + metadata["source_path"],
                  **{locale: "content/courses/langchain-ecosystem/" + path for locale, path in metadata["translation_path"].items()}},
    }
    return path, serialized(original)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--check", action="store_true")
    a = p.parse_args()
    artifacts, metadata = compile_course()
    path, data = parent_manifest(ROOT, metadata)
    artifacts[path] = data
    artifacts[ROOT / CATALOG_PATH] = catalog_bytes(ROOT, metadata, artifacts[COURSE / "course.json"], artifacts[COURSE / "hi-Latn.json"])
    for path, data in artifacts.items():
        if a.check:
            assert path.is_file() and path.read_bytes() == data, "Stale generated file: " + str(path)
        else:
            path.write_bytes(data)
    print("LangChain Ecosystem: 28 chapters, English and Roman Hinglish, 28 mobile labs, 28 diagram sources, versioned supplement manifest")


if __name__ == "__main__":
    main()
