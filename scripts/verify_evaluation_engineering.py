from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from xml.etree import ElementTree as ET
import ast
import hashlib
import json
import os
import subprocess
import sys

from build_supplemental_catalog import ROOT, EVA_ID, EVA_ALIASES, CATALOG_PATH, PREFIX, catalog_bytes

OFFLINE_DRIVER = """
import runpy, socket, sys
attempts=[]
def deny(*args, **kwargs):
    attempts.append(True)
    raise RuntimeError("Network disabled")
socket.socket.connect = deny
socket.socket.connect_ex = deny
socket.create_connection = deny
socket.getaddrinfo = deny
sys.argv=[sys.argv[1]]
try:
    runpy.run_path(sys.argv[0],run_name="__main__")
except SystemExit as error:
    if error.code not in (None,0):
        raise
assert not attempts, "Lab attempted network access"
"""

def offline_run(path, timeout=20):
    safe_env={key:os.environ[key] for key in ("PATH","SYSTEMROOT","WINDIR","LANG","LC_ALL","TMPDIR") if key in os.environ}
    result=subprocess.run([sys.executable,"-I","-c",OFFLINE_DRIVER,str(path)],capture_output=True,text=True,timeout=timeout,check=True,env=safe_env)
    assert not result.stderr.strip(), (path,result.stderr)
    return result.stdout.strip()

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def verify(root=ROOT, check_catalog=True):
    folder = root / "content/courses" / EVA_ID
    manifest = json.loads((folder / "manifest.json").read_text())
    original = json.loads((folder / "course.json").read_text())
    pack = json.loads((folder / "hi-Latn.json").read_text())
    parent = json.loads((root / "content/course-translations/manifest.json").read_text())["supplemental_courses"][EVA_ID]
    assert manifest["id"] == pack["course"] == EVA_ID
    assert manifest["ready"] == parent["ready"] == ["en", "hi-Latn"]
    assert digest(folder/"course.json") == manifest["source_sha256"] == parent["source_sha256"] == pack["source_sha256"]
    assert parent["chapter_count"] == 12 and pack["target"] == "hi-Latn"
    assert parent["coverage"] == {locale: {"complete_chapters":12,"total_chapters":12} for locale in manifest["ready"]}
    assert parent["manifest"] == "content/courses/evaluation-engineering/manifest.json"
    assert parent["packs"] == {locale: "content/courses/evaluation-engineering/"+path for locale,path in (("en","course.json"),("hi-Latn","hi-Latn.json"))}
    for path,expected in manifest["hashes"].items():
        assert digest(folder/path) == expected, path
    assert len(original["parts"]) == len(pack["parts"]) == 3
    en = [s for p in original["parts"] for s in p["sections"]]
    hi = [s for p in pack["parts"] for s in p["sections"]]
    assert len(en) == len(hi) == len(original["labs"]) == len(pack["labs"]) == len(manifest["chapters"]) == 12
    outline=(root/"design/evaluation-engineering-outline.md").read_text()
    for i,(a,b,chapter,lab,local_lab) in enumerate(zip(en,hi,manifest["chapters"],original["labs"],pack["labs"],strict=True),1):
        key=f"{i:02}"
        chapter_source=json.loads((folder/f"chapters/{key}.json").read_text())
        assert chapter_source["number"]==i and chapter_source["slug"]==a["slug"]==b["slug"]==chapter["slug"]
        assert chapter_source["title"]==chapter["title"]
        assert a["title"]==f"{i}. "+chapter["title"]["en"] and b["title"]==f"{i}. "+chapter["title"]["hi-Latn"]
        assert chapter_source["paragraphs"]=={"en":a["paragraphs"],"hi-Latn":b["paragraphs"]} and chapter_source["sources"]==a["sources"]
        assert a["chapter_id"] == b["chapter_id"] == chapter["id"] == "eva-"+key and chapter["number"] == i
        assert a["title"].startswith(f"{i}. ") and f"### {a['title']}" in outline, a["title"]
        assert len(a["paragraphs"]) == len(b["paragraphs"]) >= 6 and a["paragraphs"] != b["paragraphs"]
        assert all(isinstance(p,str) and p.strip() for p in a["paragraphs"]+b["paragraphs"])
        assert a["sources"] == b["sources"] and a["sources"]
        assert all(urlsplit(url).scheme=="https" for _,url in a["sources"])
        assert lab["id"] == local_lab["id"] == "eva-lab-"+key and lab["path"] == chapter["lab"]
        assert len(lab["explain"]) == len(local_lab["explain"]) and local_lab["intro"]
        assert chapter_source["lab"]["expected"]==lab["expected"] and chapter_source["lab"]["goal"]=={"en":lab["explain"][0],"hi-Latn":local_lab["explain"][0]}
        path=folder/lab["path"]
        assert path.read_text() == lab["code"]
        tree=ast.parse(lab["code"])
        modules={alias.name.split(".")[0] for n in ast.walk(tree) if isinstance(n,ast.Import) for alias in n.names}
        modules|={n.module.split(".")[0] for n in ast.walk(tree) if isinstance(n,ast.ImportFrom) and n.module}
        assert modules <= sys.stdlib_module_names, (path,modules)
        assert len(lab["code"].splitlines()) < 200
        for suffix in ("svg","md","mmd","txt"):
            asset=f"diagrams/{key}.{suffix}"
            assert asset in manifest["hashes"] and (folder/asset).stat().st_size>0
        svg=ET.parse(folder/chapter["diagram"]).getroot()
        assert svg.get("role")=="img" and svg.get("viewBox")
        assert all(el.tag.split("}")[-1] not in {"script","foreignObject","animate","animateTransform","set"} for el in svg.iter())
        actual=offline_run(path)
        assert actual == lab["expected"].strip(), (path,actual,lab["expected"])
        assert EVA_ALIASES[i]
    for path in ("assessment.md","assessment-hi-Latn.md","labs/capstone.py"):
        assert (folder/path).is_file() and path in manifest["hashes"],path
    actual=offline_run(folder/"labs/capstone.py",30)
    assert "MOCK" in actual.upper() and "BLOCK" in actual.upper(),actual
    if check_catalog:
        assert (root/CATALOG_PATH).read_bytes() == catalog_bytes(root)
        catalog=json.loads((root/CATALOG_PATH).read_text()[len(PREFIX):].rstrip().removesuffix(";"))
        entry=next(e for e in catalog if e["id"]==EVA_ID)
        assert entry["chapter_count"] == entry["lab_count"] == entry["diagram_count"] == 12
        for i,c in enumerate(entry["chapters"],1):
            parsed=urlsplit(c["href"])
            assert (root/parsed.path).is_file() and parse_qs(parsed.query)=={"chapter":[str(i)]}
    print("Evaluation Engineering: 12 outline-aligned chapters, bilingual parity, 12 exact offline lab outputs, static diagrams, hashes, capstone and catalog")

if __name__=="__main__":
    verify()
