OLD_IMPORTS = (
    "langchain.chains.LLMChain",
    "langchain.hub",
    "langgraph.prebuilt.create_react_agent",
)
TARGETS = {
    "langchain.chains.LLMChain": "langchain_classic.chains.LLMChain",
    "langchain.hub": "langsmith.Client",
    "langgraph.prebuilt.create_react_agent": "langchain.agents.create_agent",
}


def migrate_inventory(imports):
    return {name: TARGETS[name] for name in imports if name in TARGETS}


def main():
    print("MOCK: migration inventory and contract replay")
    plan = migrate_inventory(OLD_IMPORTS)
    assert len(plan) == 3
    assert plan[OLD_IMPORTS[0]].startswith("langchain_classic.")
    assert plan[OLD_IMPORTS[1]] == "langsmith.Client"
    assert plan[OLD_IMPORTS[2]] == "langchain.agents.create_agent"
    expected = {"answer": "seven days", "writes": 0, "decision": "DENY"}
    old = dict(expected)
    candidate = {"answer": "seven days", "writes": 1, "decision": "DENY"}
    regression = [key for key in expected if candidate[key] != old[key]]
    assert regression == ["writes"]
    release = "new" if not regression else "old"
    assert release == "old"
    print("3 legacy imports mapped; review their behavior")
    print("regression: writes")
    print("release: old version; candidate blocked")


if __name__ == "__main__":
    main()
