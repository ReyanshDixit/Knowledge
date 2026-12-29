from pathlib import Path
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
ID = "langchain-ecosystem"
FOLDER = "content/courses/" + ID
CATALOG_PATH = "content/supplemental-course-catalog.js"
PREFIX = "window.knowledgeSupplementalCourseCatalog = "
ALIASES = {
    1: ["LangChain", "orchestration frameworks"],
    2: ["LLM API", "provider abstraction"],
    3: ["langchain-core", "langchain-community", "provider integrations", "LangChain v1"],
    4: ["prompt templates", "chat messages"],
    5: ["Runnable", "chat models", "completion models"],
    6: ["output parsers", "structured output"],
    7: ["LCEL", "LangChain Expression Language"],
    8: ["branching", "parallelism", "streaming"],
    9: ["embeddings", "vector stores", "retrievers"],
    10: ["document loaders", "text splitters"],
    11: ["RAG chains", "retrieval augmented generation"],
    12: ["function calling", "tool calling"],
    13: ["memory", "conversation state"],
    14: ["callbacks", "tracing hooks", "run metadata"],
    15: ["LangGraph", "state graphs"],
    16: ["checkpointing", "human in the loop", "time travel", "resumability"],
    17: ["multi-agent", "routing"],
    18: ["tool sandbox", "permissions"],
    19: ["LangSmith", "trace anatomy", "datasets"],
    20: ["LangSmith evaluators", "LLM-as-judge", "judge calibration"],
    21: ["Langfuse", "LangFuse", "prompt management", "self-hosting"],
    22: ["OpenTelemetry", "LLM observability", "OTel"],
    23: ["observability comparison", "LangSmith vs Langfuse"],
    24: ["evaluation-driven development", "prompt management", "prompt versioning", "regression gates"],
    25: ["cost", "latency", "token tracking"],
    26: ["deployment", "recovery"],
    27: ["prompt injection", "tool misuse", "PII", "guardrails"],
    28: ["migration", "LangChain v1 migration", "LangGraph v1 migration"],
}
PREREQUISITES = [
    ("harness", "harness-chapter-1-2", "Harness: request flow"),
    ("ai-agents", "ai-agents-chapter-0-7", "AI Agents: agent loop"),
    ("rag-systems", "rag-systems-chapter-0-0", "RAG Systems: retrieval-augmented generation"),
    ("fine-tuning", "fine-tuning-block-180", "Fine-tuning: prompt engineering"),
    ("ai-production", "ai-production-chapter-3-1", "AI Systems & MLOps: release gates"),
]
RELATED = {
    5: [("harness", "harness-chapter-0-6", "Harness: context window")],
    9: [("rag-systems", "rag-systems-chapter-2-0", "RAG Systems: embeddings")],
    11: [PREREQUISITES[2]],
    12: [("harness", "harness-chapter-2-0", "Harness: tool calling"), ("ai-agents", "ai-agents-chapter-0-11", "AI Agents: function selection")],
    15: [PREREQUISITES[1]],
    18: [("harness", "harness-chapter-2-3", "Harness: authorization")],
    19: [("harness", "harness-chapter-2-9", "Harness: telemetry")],
    20: [("ai-agents", "ai-agents-chapter-3-4", "AI Agents: evaluation")],
    22: [("ai-production", "ai-production-chapter-4-0", "AI Systems & MLOps: traces")],
    24: [("fine-tuning", "fine-tuning-block-255", "Fine-tuning: baseline evaluation"), PREREQUISITES[4]],
    26: [("ai-production", "ai-production-chapter-4-2", "AI Systems & MLOps: rollback")],
    27: [("harness", "harness-chapter-2-3", "Harness: authorization")],
}


EVA_ID = "evaluation-engineering"
EVA_ALIASES = {
    1: ["evaluation engineering", "task contracts", "baseline", "evaluation metrics"],
    2: ["golden dataset", "golden cases", "coverage", "provenance"],
    3: ["data leakage", "held-out set", "frozen splits", "SHA-256"],
    4: ["classification metrics", "macro-F1", "precision", "recall"],
    5: ["retrieval evaluation", "recall@k", "MRR", "ranking"],
    6: ["groundedness", "citation support", "abstention", "answer coverage"],
    7: ["agent evaluation", "tool evaluation", "authorization", "idempotency"],
    8: ["human grading", "rubric", "adjudication"],
    9: ["judge calibration", "LLM-as-a-judge", "Cohen's kappa", "position bias"],
    10: ["baseline comparison", "candidate evaluation", "paired comparison"],
    11: ["trace diagnostics", "failure ledger", "evaluation observability"],
    12: ["release gate", "regression gate", "rollback"],
}
EVA_PREREQUISITES = [
    ("harness", "harness-chapter-2-3", "Harness: authorization"),
    ("ai-agents", "ai-agents-chapter-3-4", "AI Agents: evaluation"),
    ("rag-systems", "rag-systems-chapter-0-0", "RAG Systems: retrieval-augmented generation"),
    ("fine-tuning", "fine-tuning-block-255", "Fine-tuning: baseline evaluation"),
    ("ai-production", "ai-production-chapter-3-1", "AI Systems & MLOps: release gates"),
]
EVA_RELATED = {
    1: [EVA_PREREQUISITES[3]], 5: [EVA_PREREQUISITES[2]], 6: [EVA_PREREQUISITES[2]],
    7: EVA_PREREQUISITES[:2], 10: [EVA_PREREQUISITES[3]], 12: [EVA_PREREQUISITES[4]],
}


def build_eva_entry(root=ROOT):
    folder_path = "content/courses/" + EVA_ID
    folder = root / folder_path
    meta = json.loads((folder / "manifest.json").read_text())
    raw = (folder / meta["source_path"]).read_bytes()
    original = json.loads(raw)
    pack = json.loads((folder / meta["translation_path"]["hi-Latn"]).read_bytes())
    assert hashlib.sha256(raw).hexdigest() == meta["source_sha256"] == pack["source_sha256"]
    assert meta["ready"] == ["en", "hi-Latn"]
    chapters, parts = [], []
    for pi, (part, translated) in enumerate(zip(original["parts"], pack["parts"], strict=True), 1):
        identifiers = []
        for section, localized in zip(part["sections"], translated["sections"], strict=True):
            n = len(chapters) + 1
            c = meta["chapters"][n - 1]
            assert c["id"] == section["chapter_id"] == localized["chapter_id"] and c["number"] == n
            key = f"{n:02}"
            identifiers.append(c["id"])
            chapters.append({
                "id": c["id"], "number": n, "slug": c["slug"], "title": c["title"]["en"],
                "titles": c["title"], "part": pi, "aliases": EVA_ALIASES[n],
                "href": f"{folder_path}/reader.html?chapter={n}",
                "diagram": {"renderer": "static-svg", "svg": f"{folder_path}/{c['diagram']}",
                            "mermaid": f"{folder_path}/diagrams/{key}.mmd", "text": f"{folder_path}/diagrams/{key}.txt",
                            "source": f"{folder_path}/{c['diagram_source']}", "motion": "static"},
                "lab": f"{folder_path}/{c['lab']}", "related": [reference(x) for x in EVA_RELATED.get(n, [])],
            })
        parts.append({"number": pi, "titles": {"en": part["title"], "hi-Latn": translated["title"]}, "chapters": identifiers})
    assert len(chapters) == len(meta["chapters"]) == len(original["labs"]) == 12
    return {
        "id": EVA_ID, "title": original["title"], "label": original["title"], "scope": "supplemental",
        "description": "Evaluate AI systems from task contracts and golden datasets to classification, retrieval, grounded answers, agents, judge calibration, tracing and release gates through offline Python labs.",
        "path": f"{folder_path}/{meta['source_path']}", "source_sha256": meta["source_sha256"],
        "manifest": f"{folder_path}/manifest.json", "reader": f"{folder_path}/reader.html",
        "status": "published", "ready": meta["ready"], "chapter_count": len(chapters),
        "diagram_count": len(chapters), "lab_count": len(original["labs"]), "parts": parts,
        "aliases": ["Evaluation Engineering", "EVA", "AI evaluation", "AI evals", "LLM evaluation", "golden dataset", "regression gate"],
        "prerequisites": [reference(x) for x in EVA_PREREQUISITES], "chapters": chapters,
    }


def reference(item):
    cid, anchor, title = item
    return {"course": cid, "anchor": anchor, "title": title}


def build_entry(root=ROOT, metadata=None, source_data=None, translated_data=None):
    folder = root / FOLDER
    meta = metadata or json.loads((folder / "manifest.json").read_text())
    raw = source_data or (folder / meta["source_path"]).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == meta["source_sha256"], ID
    original = json.loads(raw)
    pack = json.loads(translated_data or (folder / meta["translation_path"]["hi-Latn"]).read_bytes())
    assert meta["ready"] == ["en", "hi-Latn"] and pack["source_sha256"] == meta["source_sha256"]
    assert len(original["parts"]) == len(pack["parts"]) == 5
    chapters, parts = [], []
    for pi, (part, translated) in enumerate(zip(original["parts"], pack["parts"]), 1):
        identifiers = []
        for section, localized in zip(part["sections"], translated["sections"], strict=True):
            n = len(chapters) + 1
            c = meta["chapters"][n - 1]
            assert c["id"] == section["chapter_id"] == localized["chapter_id"] and c["number"] == n
            key = f"{n:02}"
            identifiers.append(c["id"])
            chapters.append({
                "id": c["id"], "number": n, "slug": c["slug"], "title": c["title"]["en"],
                "titles": c["title"], "part": pi, "aliases": ALIASES[n],
                "href": f"{FOLDER}/reader.html?chapter={n}",
                "diagram": {"renderer": "static-svg", "svg": f"{FOLDER}/{c['diagram']}",
                            "mermaid": f"{FOLDER}/diagrams/{key}.mmd", "text": f"{FOLDER}/diagrams/{key}.txt",
                            "source": f"{FOLDER}/{c['diagram_source']}", "motion": "static"},
                "lab": f"{FOLDER}/{c['lab']}", "related": [reference(x) for x in RELATED.get(n, [])],
            })
        parts.append({"number": pi, "titles": {"en": part["title"], "hi-Latn": translated["title"]}, "chapters": identifiers})
    assert len(chapters) == len(meta["chapters"]) == len(original["labs"]) == 28
    return {
        "id": ID, "title": original["title"], "label": original["title"], "scope": "supplemental",
        "description": "LangChain orchestration, LangGraph agents, retrieval, LangSmith, Langfuse, OpenTelemetry, evaluation and production.",
        "path": f"{FOLDER}/{meta['source_path']}", "source_sha256": meta["source_sha256"],
        "manifest": f"{FOLDER}/manifest.json", "reader": f"{FOLDER}/reader.html",
        "status": "published", "ready": meta["ready"], "chapter_count": len(chapters),
        "diagram_count": len(chapters), "lab_count": len(original["labs"]), "parts": parts,
        "aliases": ["LangChain Ecosystem", "LangChain", "LangGraph", "LangSmith", "Langfuse", "LCEL", "Runnable",
                    "OpenTelemetry", "LLM observability", "prompt management", "evaluation-driven development"],
        "prerequisites": [reference(x) for x in PREREQUISITES], "chapters": chapters,
    }


def catalog_bytes(root=ROOT, metadata=None, source_data=None, translated_data=None):
    entry = build_entry(root, metadata, source_data, translated_data)
    entries = [entry]
    if (root / "content/courses/evaluation-engineering/manifest.json").is_file():
        entries.append(build_eva_entry(root))
    return (PREFIX + json.dumps(entries, ensure_ascii=False, indent=2) + ";\n").encode()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    path = ROOT / CATALOG_PATH
    data = catalog_bytes()
    if args.check:
        assert path.read_bytes() == data, "Stale supplemental catalog"
    else:
        path.write_bytes(data)
    entries = json.loads(data.decode()[len(PREFIX):].rstrip().removesuffix(";"))
    print("Supplemental catalog: " + ", ".join(f"{entry['id']} ({len(entry['parts'])} parts, {entry['chapter_count']} chapters)" for entry in entries))


if __name__ == "__main__":
    main()
