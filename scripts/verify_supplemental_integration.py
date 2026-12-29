from pathlib import Path
from urllib.parse import urlparse, parse_qs
from xml.etree import ElementTree as ET
import hashlib
import json
from build_supplemental_catalog import ROOT, FOLDER, ID, CATALOG_PATH, PREFIX, catalog_bytes

def load_js(path, prefix):
    text = path.read_text(encoding="utf-8")
    assert text.startswith(prefix) and text.rstrip().endswith(";"), path
    return json.loads(text[len(prefix):].rstrip().removesuffix(";"))

def verify(root=ROOT):
    catalog_path = root / CATALOG_PATH
    assert catalog_path.read_bytes() == catalog_bytes(root), "Stale supplemental catalog"
    entries = load_js(catalog_path, PREFIX)
    assert entries[0]["id"] == ID
    expected_ids = set(json.loads((root / "content/course-translations/manifest.json").read_text())["supplemental_courses"])
    assert {item["id"] for item in entries} == expected_ids and len(entries) == len(expected_ids)
    entry = entries[0]
    folder = root / FOLDER
    manifest = json.loads((root / entry["manifest"]).read_text())
    parent = json.loads((root / "content/course-translations/manifest.json").read_text())["supplemental_courses"][ID]
    assert parent["catalog"] == CATALOG_PATH and parent["manifest"] == entry["manifest"]
    assert entry["source_sha256"] == parent["source_sha256"] == manifest["source_sha256"]
    assert entry["ready"] == parent["ready"] == ["en", "hi-Latn"]
    assert parent["chapter_count"] == 28 and set(parent["packs"]) == set(entry["ready"])
    assert parent["packs"]["en"] == entry["path"]
    assert parent["packs"]["hi-Latn"] == f"{FOLDER}/{manifest['translation_path']['hi-Latn']}"
    assert all(v == {"complete_chapters": 28, "total_chapters": 28} for v in parent["coverage"].values())
    assert set(parent["coverage"]) == set(entry["ready"])
    assert entry["chapter_count"] == entry["diagram_count"] == entry["lab_count"] == len(entry["chapters"]) == 28
    assert len(entry["parts"]) == 5
    assert [cid for part in entry["parts"] for cid in part["chapters"]] == [c["id"] for c in entry["chapters"]]
    original = json.loads((root / entry["path"]).read_text())
    localized = json.loads((root / parent["packs"]["hi-Latn"]).read_text())
    source = [s for part in original["parts"] for s in part["sections"]]
    translated = [s for part in localized["parts"] for s in part["sections"]]
    assert len(source) == len(translated) == 28
    label_index = load_js(root / "content/navigation-labels.js", "window.knowledgeNavigationLabels = ")
    anchors = {"fine-tuning": {key for key in label_index if key.startswith("fine-tuning-block-")}}
    for cid in ("harness", "ai-agents", "rag-systems", "ai-production"):
        if cid in ("harness", "ai-agents"):
            prefix = "window.knowledgeHarness = " if cid == "harness" else "window.knowledgeAgents = "
            doc = load_js(root / "content" / (cid + ".js"), prefix)
        else:
            doc = json.loads((root / "content/courses" / (cid + ".json")).read_text())
        anchors[cid] = {f"{cid}-chapter-{pi}-{si}" for pi,part in enumerate(doc["parts"]) for si,_ in enumerate(part["sections"])}
    assert {ref["course"] for ref in entry["prerequisites"]} == set(anchors)
    def verify_ref(ref):
        assert ref["anchor"] in anchors[ref["course"]], ref
    for ref in entry["prerequisites"]:
        verify_ref(ref)
    for i,(c,en,hi) in enumerate(zip(entry["chapters"],source,translated,strict=True),1):
        assert c["id"] == en["chapter_id"] == hi["chapter_id"] == manifest["chapters"][i-1]["id"]
        assert c["number"] == i and en["sources"] == hi["sources"] and en["sources"]
        assert len(en["paragraphs"]) == len(hi["paragraphs"]) and len(en["paragraphs"]) >= 6
        u=urlparse(c["href"])
        assert u.path == entry["reader"] and parse_qs(u.query) == {"chapter":[str(i)]} and (root/u.path).is_file()
        assert c["diagram"]["renderer"] == "static-svg" and c["diagram"]["motion"] == "static"
        for name in ("svg","mermaid","text","source"):
            asset = root / c["diagram"][name]
            rel = asset.relative_to(folder).as_posix()
            assert hashlib.sha256(asset.read_bytes()).hexdigest()==manifest["hashes"][rel]
        svg=ET.parse(root/c["diagram"]["svg"]).getroot()
        assert svg.attrib.get("role")=="img" and "viewBox" in svg.attrib
        assert all(el.tag.split("}")[-1] not in {"script","foreignObject","animate","animateTransform","set"} for el in svg.iter())
        lab=root/c["lab"]
        assert hashlib.sha256(lab.read_bytes()).hexdigest()==manifest["hashes"][lab.relative_to(folder).as_posix()]
        assert c["aliases"]
        for ref in c["related"]:
            verify_ref(ref)
    required={"langchain","langsmith","langfuse","langgraph","lcel","runnable","opentelemetry","llm observability","prompt management","evaluation-driven development"}
    assert required <= {a.lower() for c in entry["chapters"] for a in c["aliases"]}
    if "evaluation-engineering" in expected_ids:
        from verify_evaluation_engineering import verify as verify_eva
        verify_eva(root, check_catalog=False)
        eva = next(item for item in entries if item["id"] == "evaluation-engineering")
        assert [cid for part in eva["parts"] for cid in part["chapters"]] == [chapter["id"] for chapter in eva["chapters"]]
        for ref in eva["prerequisites"]:
            verify_ref(ref)
        for chapter in eva["chapters"]:
            u = urlparse(chapter["href"])
            assert u.path == eva["reader"] and parse_qs(u.query) == {"chapter":[str(chapter["number"])]} and (root/u.path).is_file()
            assert chapter["aliases"] and chapter["diagram"]["motion"] == "static"
            for ref in chapter["related"]:
                verify_ref(ref)
    print("Supplemental integration: 5 parts, 28 indexed deep links, static SVG/Mermaid/text assets, labs, citations, 28/28 en and hi-Latn, verified prerequisite anchors")

if __name__ == "__main__":
    verify()
