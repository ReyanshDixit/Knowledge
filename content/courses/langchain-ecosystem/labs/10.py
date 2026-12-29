import json
import sys
import os

RAW = '{"source":"P-returns","revision":2,"text":"return within seven days keep your receipt contact local support"}'

def load_and_split(payload, size=5, overlap=2):
    if not 0 <= overlap < size:
        raise ValueError("invalid overlap")
    record = json.loads(payload)
    if not isinstance(record["text"], str) or not record["text"].strip():
        raise ValueError("empty document")
    words = record["text"].split()
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        chunks.append({
            "id": f'{record["source"]}@{record["revision"]}:{start}-{end}',
            "text": " ".join(words[start:end]),
            "source": record["source"],
            "revision": record["revision"],
            "start": start,
            "end": end,
        })
        if end == len(words):
            break
        start = end - overlap
    return chunks

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.documents import Document
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    record = json.loads(RAW)
    splitter = RecursiveCharacterTextSplitter(chunk_size=30, chunk_overlap=5,
                                              add_start_index=True)
    chunks = splitter.split_documents([Document(page_content=record["text"],
        metadata={"source": record["source"], "revision": record["revision"]})])
    assert len(chunks) > 1
    assert all(chunk.metadata["source"] == "P-returns" and
               chunk.metadata["revision"] == 2 for chunk in chunks)
    print("FRAMEWORK: real RecursiveCharacterTextSplitter; provenance preserved")

def mock():
    chunks = load_and_split(RAW)
    assert [(c["start"], c["end"]) for c in chunks] == [(0, 5), (3, 8), (6, 10)]
    assert len({c["id"] for c in chunks}) == 3
    try:
        load_and_split(RAW, size=5, overlap=5)
    except ValueError:
        print("MOCK: 3 chunks; overlap 2 words; source P-returns revision 2")
        print("Invalid overlap: rejected")
    else:
        raise AssertionError("invalid overlap accepted")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
