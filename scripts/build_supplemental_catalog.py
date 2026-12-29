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
    return (PREFIX + json.dumps([entry], ensure_ascii=False, indent=2) + ";\n").encode()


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
    print("Supplemental catalog: 5 ordered parts, 28 chapter URLs, aliases, lab/diagram assets and prerequisites")


if __name__ == "__main__":
    main()
