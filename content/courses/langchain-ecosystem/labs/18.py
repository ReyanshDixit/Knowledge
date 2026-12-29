import os
import sys
from typing import TypedDict


DATA = {"A-17": "2 demo items", "B-99": "9 demo items"}


class State(TypedDict, total=False):
    proposal: dict
    result: str


def allowed(proposal, principal, approval):
    if not isinstance(proposal, dict) or set(proposal) != {"name", "args"} or proposal["name"] != "lookup_order":
        return False
    args = proposal["args"]
    if not isinstance(args, dict) or set(args) != {"order"}:
        return False
    order = args["order"]
    return (
        isinstance(order, str) and order in DATA
        and order.startswith(principal + "-")
        and approval == (principal, "lookup_order", order)
    )


def lookup_order(order: str) -> str:
    """Return a synthetic local order summary."""
    return DATA[order]


def mock_run(proposal, principal, approval):
    if not allowed(proposal, principal, approval):
        return "DENIED"
    return lookup_order(**proposal["args"])


def real_runner(principal, approval):
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.messages import AIMessage
    from langchain_core.tools import tool
    from langgraph.graph import END, START, StateGraph
    from langgraph.prebuilt import ToolNode

    tool_node = ToolNode([tool(lookup_order)])

    def guard(state):
        proposal = state["proposal"]
        if not allowed(proposal, principal, approval):
            return {"result": "DENIED"}
        call = {
            "name": proposal["name"], "args": proposal["args"],
            "id": "demo-call", "type": "tool_call"
        }
        response = tool_node.invoke({"messages": [AIMessage(content="", tool_calls=[call])]})
        return {"result": response["messages"][-1].content}

    builder = StateGraph(State)
    builder.add_node("guard", guard)
    builder.add_edge(START, "guard")
    builder.add_edge("guard", END)
    graph = builder.compile()
    return lambda proposal: graph.invoke({"proposal": proposal})["result"]


if __name__ == "__main__":
    real = "--langgraph" in sys.argv
    principal = "A"
    approval = ("A", "lookup_order", "A-17")
    run = real_runner(principal, approval) if real else lambda p: mock_run(p, principal, approval)
    valid = run({"name": "lookup_order", "args": {"order": "A-17"}})
    other = run({"name": "lookup_order", "args": {"order": "B-99"}})
    unknown = run({"name": "delete_order", "args": {"order": "A-17"}})
    unapproved = real_runner(principal, None) if real else lambda p: mock_run(p, principal, None)
    missing_approval = unapproved({"name": "lookup_order", "args": {"order": "A-17"}})
    assert (valid, other, unknown, missing_approval) == ("2 demo items", "DENIED", "DENIED", "DENIED")
    print("LANGGRAPH local" if real else "MOCK guarded tool")
    print("Approved: " + valid)
    print("Cross-tenant: " + other)
    print("Unlisted: " + unknown)
    print("Unapproved: " + missing_approval)
    print("External effects: 0")
