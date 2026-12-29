import os
import sys


def lookup(item):
    return {"X7": "in stock"}.get(item, "unknown")


def mock():
    trace = "T1"
    runs = [
        {"id": "R1", "parent": None, "trace": trace, "ms": 25},
        {"id": "R2", "parent": "R1", "trace": trace, "ms": 12},
        {"id": "R3", "parent": "R1", "trace": trace, "ms": 8},
    ]
    reference = {"item": "X7", "expected": "in stock"}
    result = lookup(reference["item"])
    roots = [run for run in runs if run["parent"] is None]
    assert len(roots) == 1
    children = [run for run in runs if run["parent"] == roots[0]["id"]]
    assert len(children) == 2
    assert all(run["trace"] == trace for run in runs)
    assert result == reference["expected"]
    print(f"MOCK LangSmith trace: root={len(roots)} children={len(children)} reference={result}")


def live():
    if not os.environ.get("LANGSMITH_API_KEY") or not os.environ.get("LANGSMITH_PROJECT"):
        raise SystemExit("Set LANGSMITH_API_KEY and LANGSMITH_PROJECT for an approved private project.")
    from langsmith import Client, traceable, tracing_context

    client = Client()
    project = os.environ["LANGSMITH_PROJECT"]

    @traceable(name="synthetic-lookup", run_type="tool", client=client, project_name=project)
    def traced_lookup(item):
        return lookup(item)

    @traceable(name="synthetic-answer", run_type="chain", client=client, project_name=project)
    def answer(status):
        return {"answer": status}

    @traceable(name="synthetic-shop-request", run_type="chain", client=client, project_name=project)
    def request(item):
        return answer(traced_lookup(item))

    try:
        with tracing_context(enabled=True, project_name=project, client=client):
            result = request("X7")
        assert result == {"answer": "in stock"}
        client.flush(timeout=10)
        print("LIVE synthetic request completed; flush requested; verify the private dashboard.")
    finally:
        client.close(timeout=10)


if __name__ == "__main__":
    if "--live" in sys.argv:
        live()
    else:
        mock()
