import os
import sys
from contextlib import contextmanager
from time import perf_counter

class LocalTracer:
    def __init__(self):
        self.events = []

    @contextmanager
    def span(self, name, parent_id=None):
        run_id = f"run-{len(self.events) + 1}"
        event = {"id": run_id, "parent": parent_id, "name": name,
                 "status": "running", "duration_ms": None}
        self.events.append(event)
        started = perf_counter()
        try:
            yield run_id
        except BaseException:
            event["status"] = "error"
            raise
        else:
            event["status"] = "ok"
        finally:
            event["duration_ms"] = (perf_counter() - started) * 1000

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.callbacks import BaseCallbackHandler
    from langchain_core.runnables import RunnableLambda

    class SafeHandler(BaseCallbackHandler):
        def __init__(self):
            self.events = {}

        def on_chain_start(self, serialized, inputs, *, run_id, parent_run_id=None, **kwargs):
            self.events[run_id] = {"parent": parent_run_id, "status": "running"}

        def on_chain_end(self, outputs, *, run_id, **kwargs):
            self.events[run_id]["status"] = "ok"

        def on_chain_error(self, error, *, run_id, **kwargs):
            self.events[run_id]["status"] = "error"

    handler = SafeHandler()
    chain = RunnableLambda(lambda x: x.strip()) | RunnableLambda(lambda x: x.upper())
    result = chain.invoke("  return  ", config={"callbacks": [handler],
                          "tags": ["synthetic"], "metadata": {"fixture": "P1"},
                          "run_name": "local-demo"})
    assert result == "RETURN"
    assert len(handler.events) == 3
    assert sum(e["parent"] is None for e in handler.events.values()) == 1
    assert all(e["status"] == "ok" for e in handler.events.values())
    print("FRAMEWORK: local callbacks; 1 root and 2 children; no cloud export")

def mock():
    tracer = LocalTracer()
    try:
        with tracer.span("rag") as root:
            with tracer.span("retrieve", root):
                result = ["P1"]
                assert result
            with tracer.span("generate", root):
                raise ValueError("synthetic failure")
    except ValueError:
        pass
    assert [(e["name"], e["status"]) for e in tracer.events] == [
        ("rag", "error"), ("retrieve", "ok"), ("generate", "error")
    ]
    assert all(e["duration_ms"] >= 0 for e in tracer.events)
    assert tracer.events[1]["parent"] == tracer.events[2]["parent"] == tracer.events[0]["id"]
    print("MOCK: 1 root, 2 child spans; retrieval ok, generation error")
    print("Local durations measured; no payloads or cloud export")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
