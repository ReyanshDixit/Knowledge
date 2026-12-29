import os
import sys
from copy import deepcopy
from typing import TypedDict


class State(TypedDict, total=False):
    ticket: str
    decision: str
    result: str


def mock_review():
    checkpoints = {"demo-thread": {"ticket": "T-17", "decision": "pending"}}
    paused = deepcopy(checkpoints["demo-thread"])
    assert paused["decision"] == "pending"
    approved = deepcopy(paused)
    approved.update(decision="approve", result="preview approved")
    rejected = deepcopy(paused)
    rejected.update(decision="reject", result="preview rejected")
    assert checkpoints["demo-thread"] == paused
    assert approved != rejected
    return approved["result"], rejected["result"]


def real_review():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Command, interrupt

    def review(state):
        decision = interrupt({"ticket": state["ticket"], "choices": ["approve", "reject"]})
        if decision not in ("approve", "reject"):
            raise ValueError("Invalid decision")
        return {"decision": decision}

    def finish(state):
        return {"result": "preview approved" if state["decision"] == "approve" else "preview rejected"}

    builder = StateGraph(State)
    builder.add_node("review", review)
    builder.add_node("finish", finish)
    builder.add_edge(START, "review")
    builder.add_edge("review", "finish")
    builder.add_edge("finish", END)
    graph = builder.compile(checkpointer=InMemorySaver())
    outcomes = []
    for thread_id, decision in (("demo-approve", "approve"), ("demo-reject", "reject")):
        config = {"configurable": {"thread_id": thread_id}}
        paused = graph.invoke({"ticket": "T-17"}, config)
        assert paused.get("__interrupt__")
        assert graph.get_state(config).values["ticket"] == "T-17"
        result = graph.invoke(Command(resume=decision), config)
        assert result["decision"] == decision
        assert list(graph.get_state_history(config))
        outcomes.append(result["result"])
    return tuple(outcomes)


if __name__ == "__main__":
    real = "--langgraph" in sys.argv
    approved, rejected = real_review() if real else mock_review()
    assert (approved, rejected) == ("preview approved", "preview rejected")
    print("LANGGRAPH local" if real else "MOCK checkpoint and review")
    print("approve: " + approved)
    print("reject: " + rejected)
    print("External effects: 0")
