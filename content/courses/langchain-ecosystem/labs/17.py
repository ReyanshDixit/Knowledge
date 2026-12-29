import os
import sys
from operator import add
from typing import Annotated, TypedDict


class State(TypedDict, total=False):
    tasks: list[str]
    evidence: Annotated[list[str], add]


def stock_worker(state):
    return {"evidence": ["stock: 3 demo items"]}


def policy_worker(state):
    return {"evidence": ["policy: 7 days"]}


def mock_workers(tasks):
    workers = {"stock": stock_worker, "policy": policy_worker}
    if not set(tasks).issubset(workers) or len(tasks) > 2:
        raise ValueError("Invalid task budget")
    return sorted(item for task in tasks for item in workers[task]({})["evidence"])


def real_workers(tasks):
    if not set(tasks).issubset({"stock", "policy"}) or len(tasks) > 2:
        raise ValueError("Invalid task budget")
    if not tasks:
        return []
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Send

    def worker(state):
        return {"stock": stock_worker, "policy": policy_worker}[state["task"]]({})

    def route(state):
        return [Send("worker", {"task": task}) for task in state["tasks"]]

    builder = StateGraph(State)
    builder.add_node("worker", worker)
    builder.add_conditional_edges(START, route, ["worker"])
    builder.add_edge("worker", END)
    graph = builder.compile()
    result = graph.invoke({"tasks": tasks, "evidence": []}, {"recursion_limit": 8})
    return sorted(result["evidence"])


if __name__ == "__main__":
    real = "--langgraph" in sys.argv
    run = real_workers if real else mock_workers
    evidence = run(["stock", "policy"])
    assert evidence == ["policy: 7 days", "stock: 3 demo items"]
    try:
        run(["stock", "policy", "stock"])
    except ValueError:
        blocked = True
    else:
        blocked = False
    assert blocked
    print("LANGGRAPH local" if real else "MOCK bounded workers")
    print(" | ".join(evidence))
    print("Over-budget request blocked")
