from pathlib import Path
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit
import ast
import hashlib
import json
import os
import re
import subprocess
import sys

from build_langchain_course import ROOT, COURSE, compile_course, parent_manifest, digest
from verify_supplemental_integration import verify as verify_supplement_integration

OFFLINE_DRIVER = """
import runpy, socket, sys
attempts=[]
def deny(*args,**kwargs):
    attempts.append(True)
    raise RuntimeError('Network disabled in mock verification')
socket.socket.connect=deny
socket.socket.connect_ex=deny
socket.create_connection=deny
socket.getaddrinfo=deny
sys.argv=[sys.argv[1]]
try:
    runpy.run_path(sys.argv[0],run_name='__main__')
except SystemExit as error:
    if error.code not in (None,0): raise
assert not attempts, 'Mock attempted network access'
"""

def offline_run(path):
    safe_env = {key: os.environ[key] for key in ("PATH", "SYSTEMROOT", "WINDIR", "LANG", "LC_ALL", "TMPDIR") if key in os.environ}
    result = subprocess.run([sys.executable, "-I", "-c", OFFLINE_DRIVER, str(path)], env=safe_env,
                            capture_output=True, text=True, timeout=20, check=True)
    assert not result.stderr.strip(), (path, result.stderr)
    return result.stdout.strip()


def verify():
    artifacts, meta = compile_course()
    path, data = parent_manifest(ROOT, meta)
    artifacts[path] = data
    for path, data in artifacts.items():
        assert path.is_file() and path.read_bytes() == data, ("stale course artifact", path)
    for p in ["course.json", "hi-Latn.json", "assessment.md", "labs/capstone.py"]:
        assert p in meta["hashes"], ("missing hashed artifact", p)
    original = json.loads((COURSE/"course.json").read_text())
    pack = json.loads((COURSE/"hi-Latn.json").read_text())
    assert pack["source_sha256"] == digest((COURSE/"course.json").read_bytes())
    assert pack["target"] == "hi-Latn" and meta["ready"] == ["en", "hi-Latn"]
    chapters = [section for part in original["parts"] for section in part["sections"]]
    translated = [section for part in pack["parts"] for section in part["sections"]]
    assert len(chapters) == len(translated) == len(original["labs"]) == len(pack["labs"]) == 28
    for i, (chapter, hinglish, lab, localized, entry) in enumerate(zip(chapters, translated, original["labs"], pack["labs"], meta["chapters"]), 1):
        key = f"{i:02}"
        assert entry["number"] == i and chapter["chapter_id"] == hinglish["chapter_id"] == entry["id"]
        assert len(chapter["paragraphs"]) == len(hinglish["paragraphs"])
        assert chapter["sources"] == hinglish["sources"] and all(urlsplit(s[1]).scheme == "https" for s in chapter["sources"])
        assert chapter["paragraphs"] != hinglish["paragraphs"], ("untranslated chapter", i)
        assert lab["id"] == localized["id"] and len(lab["explain"]) == len(localized["explain"])
        path = COURSE / entry["lab"]
        code = path.read_text(encoding="utf-8")
        assert code == lab["code"] and len(code.splitlines()) <= 200
        ast.parse(code)
        assert not re.search(r"""(?i)(?:api[_ -]?key|secret|token)\s*=\s*['"][A-Za-z0-9_-]{20,}""", code), key
        actual = offline_run(path)
        assert actual == lab["expected"].strip(), (key, actual, lab["expected"])
        diagram_path = COURSE / entry["diagram"]
        assert entry["diagram"] in meta["hashes"]
        diagram = ET.parse(diagram_path).getroot()
        assert diagram.tag.endswith("svg") and all(el.tag.rsplit("}",1)[-1] not in {"script","foreignObject"} for el in diagram.iter()), key
        for el in diagram.iter():
            assert all(not k.lower().startswith("on") for k in el.attrib), key
        assert Path(entry["diagram_source"]).suffix == ".md" and (COURSE / entry["diagram_source"]).is_file()
        assert (COURSE / f"diagrams/{key}.mmd").is_file() and (COURSE / f"diagrams/{key}.txt").is_file()
        print(f"{key}: {len(chapter['paragraphs'])} aligned bilingual paragraphs; exact offline lab output, Mermaid/ASCII/SVG and verified schema")
    capstone = COURSE/"labs/capstone.py"
    code=capstone.read_text()
    assert 0 < len(code.splitlines()) <= 200
    ast.parse(code)
    output = offline_run(capstone)
    assert "MOCK" in output.upper() and "BLOCK" in output.upper(), output
    print("Capstone mock passed: ", output.replace("\n", " | "))
    parent = json.loads((ROOT/"content/course-translations/manifest.json").read_bytes())
    assert len(parent["courses"]) == 12 and all(len(set(v["ready"]) | {"en"}) == 24 for v in parent["courses"].values()), "Canonical coverage changed"
    assert parent["supplemental_courses"]["langchain-ecosystem"]["source_sha256"] == meta["source_sha256"]
    verify_supplement_integration(ROOT)
    print("28 isolated offline mock labs + capstone; 28 diagrams; EN/Hinglish structural parity; canonical coverage unchanged.")


if __name__ == "__main__":
    verify()
