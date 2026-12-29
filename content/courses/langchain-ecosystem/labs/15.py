import os
import sys
from typing import TypedDict


class State(TypedDict, total=False):
    request: str
    route: str
    answer: str


def classify(state):
    route = "delivery" if "delivery" in state["request"].lower() else "review"
    return {"route": route}


def delivery(state):
    return {"answer": "Synthetic delivery: 2 days"}


def review(state):
    return {"answer": "Manual review needed"}


def mock_graph(request):
    state = {"request": request}
    state.update(classify(state))
    state.update({"delivery": delivery, "review": review}[state["route"]](state))
    return state


def real_graph():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langgraph.graph import END, START, StateGraph

    builder = StateGraph(State)
    builder.add_node("classify", classify)
    builder.add_node("delivery", delivery)
    builder.add_node("review", review)
    builder.add_edge(START, "classify")
    builder.add_conditional_edges(
        "classify", lambda state: state["route"],
        {"delivery": "delivery", "review": "review"}
    )
    builder.add_edge("delivery", END)
    builder.add_edge("review", END)
    graph = builder.compile()
    return lambda request: graph.invoke({"request": request})


if __name__ == "__main__":
    real = "--langgraph" in sys.argv
    invoke = real_graph() if real else mock_graph
    first = invoke("delivery estimate")
    second = invoke("unknown request")
    assert first["route"] == "delivery" and first["answer"] == "Synthetic delivery: 2 days"
    assert second["route"] == "review" and second["answer"] == "Manual review needed"
    print("LANGGRAPH local" if real else "MOCK state graph")
    print(first["route"] + ": " + first["answer"])
    print(second["route"] + ": " + second["answer"])
