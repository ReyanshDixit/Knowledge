import sys
import os
import re

DOCS = [
    {"id": "P1-v2", "tenant": "alpha", "topic": "return", "current": True,
     "fact": "Return window: seven days."},
    {"id": "P1-v1", "tenant": "alpha", "topic": "return", "current": False,
     "fact": "Return window: fourteen days."},
    {"id": "P2-v1", "tenant": "beta", "topic": "return", "current": True,
     "fact": "Return window: thirty days."},
    {"id": "P3-v1", "tenant": "alpha", "topic": "delivery", "current": True,
     "fact": "Delivery estimate: three days."},
]

def retrieve(request):
    words = set(re.findall(r"[a-z]+", request["question"].lower()))
    candidates = [d for d in DOCS if d["current"] and
                  d["tenant"] == request["tenant"] and d["topic"] in words]
    return {"question": request["question"], "evidence": candidates[:1]}

def answer(bundle):
    if not bundle["evidence"]:
        return {"answer": "Insufficient evidence", "sources": []}
    selected = bundle["evidence"][0]
    return {"answer": selected["fact"], "sources": [selected["id"]]}

def ask(chain):
    result = chain({"question": "What is the return window?", "tenant": "alpha"})
    unknown = chain({"question": "Do you repair laptops?", "tenant": "alpha"})
    assert result == {"answer": "Return window: seven days.", "sources": ["P1-v2"]}
    assert unknown == {"answer": "Insufficient evidence", "sources": []}

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.runnables import RunnableLambda
    chain = RunnableLambda(retrieve) | RunnableLambda(answer)
    ask(chain.invoke)
    print("FRAMEWORK: real LCEL chain; deterministic mock extractor; P1-v2")

def mock():
    ask(lambda request: answer(retrieve(request)))
    print("MOCK: Return window: seven days. [P1-v2]")
    print("Missing evidence: abstain; stale and other-tenant sources: excluded")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
