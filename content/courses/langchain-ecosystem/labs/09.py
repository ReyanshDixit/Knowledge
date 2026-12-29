import math
import re
import sys
import os

WORDS = ("return", "refund", "delivery", "tracking")
ROWS = [
    ("P1", "alpha", "return refund refund"),
    ("P2", "alpha", "delivery tracking"),
    ("P3", "beta", "refund return"),
]

def embed(text):
    tokens = re.findall(r"[a-z]+", text.lower())
    return [float(tokens.count(word)) for word in WORDS]

def cosine(left, right):
    assert len(left) == len(right)
    norm = math.sqrt(sum(x*x for x in left) * sum(y*y for y in right))
    return sum(x*y for x, y in zip(left, right)) / norm if norm else 0.0

def retrieve(query, tenant):
    query_vector = embed(query)
    if not any(query_vector):
        return []
    permitted = [(doc_id, cosine(query_vector, embed(text)))
                 for doc_id, owner, text in ROWS if owner == tenant]
    return [doc_id for doc_id, score in sorted(permitted, key=lambda r: (-r[1], r[0]))
            if score > 0][:2]

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.documents import Document
    from langchain_core.embeddings import Embeddings
    from langchain_core.vectorstores import InMemoryVectorStore

    class TinyEmbeddings(Embeddings):
        def embed_documents(self, texts):
            return [embed(text) for text in texts]

        def embed_query(self, text):
            return embed(text)

    store = InMemoryVectorStore(TinyEmbeddings())
    store.add_documents([Document(id=i, page_content=t, metadata={"tenant": o})
                         for i, o, t in ROWS])
    retriever = store.as_retriever(search_kwargs={
        "k": 1, "filter": lambda doc: doc.metadata["tenant"] == "alpha"
    })
    matched = retriever.invoke("return refund")
    assert [doc.id for doc in matched] == ["P1"]
    print("FRAMEWORK: real InMemoryVectorStore; toy count embeddings; P1")

def mock():
    result = retrieve("return refund", "alpha")
    assert result == ["P1"]
    assert retrieve("unknown", "alpha") == []
    assert retrieve("return refund", "beta") == ["P3"]
    print("MOCK: lexical count vectors, cosine similarity; P1")
    print("Unknown query: abstain; cross-tenant result: excluded")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
