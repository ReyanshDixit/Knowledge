import os
import sys

class LocalMemory:
    def __init__(self, max_turns):
        self.max_turns = max_turns
        self.sessions = {}

    def add(self, tenant, thread, user, assistant):
        key = (tenant, thread)
        turns = self.sessions.setdefault(key, [])
        turns.append((user, assistant))
        self.sessions[key] = turns[-self.max_turns:]

    def read(self, tenant, thread):
        return list(self.sessions.get((tenant, thread), []))

    def forget(self, tenant, thread):
        self.sessions.pop((tenant, thread), None)

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.messages import AIMessage, HumanMessage
    from langgraph.graph import StateGraph, START, END, MessagesState
    from langgraph.checkpoint.memory import InMemorySaver

    def reply(state):
        return {"messages": [AIMessage(content="Synthetic acknowledgement")]}

    builder = StateGraph(MessagesState)
    builder.add_node("reply", reply)
    builder.add_edge(START, "reply")
    builder.add_edge("reply", END)
    app = builder.compile(checkpointer=InMemorySaver())
    alpha = {"configurable": {"thread_id": "alpha:T1"}}
    beta = {"configurable": {"thread_id": "beta:T1"}}
    app.invoke({"messages": [HumanMessage(content="Return window?")]}, alpha)
    result = app.invoke({"messages": [HumanMessage(content="Receipt?")]}, alpha)
    other = app.invoke({"messages": [HumanMessage(content="Delivery?")]}, beta)
    assert len(result["messages"]) == 4
    assert len(other["messages"]) == 2
    assert other["messages"][0].content == "Delivery?"
    print("FRAMEWORK: real graph checkpointer; deterministic replies; separate threads")


def mock():
    memory = LocalMemory(max_turns=2)
    memory.add("alpha", "T1", "Hello", "Welcome")
    memory.add("alpha", "T1", "Return window?", "Seven days")
    memory.add("alpha", "T1", "Receipt?", "Keep it")
    memory.add("beta", "T1", "Delivery?", "Three days")
    assert len(memory.read("alpha", "T1")) == 2
    assert memory.read("alpha", "T1")[0][0] == "Return window?"
    assert memory.read("beta", "T1") == [("Delivery?", "Three days")]
    memory.forget("alpha", "T1")
    assert not memory.read("alpha", "T1") and memory.read("beta", "T1")
    print("MOCK: 2-turn window; tenant-thread isolation verified")
    print("Thread deletion: alpha cleared; beta unchanged")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
