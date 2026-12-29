import os
import sys

PACKAGES = {
    "prompts": "langchain-core",
    "agent": "langchain",
    "provider": "langchain-openai",
    "utility": "langchain-community",
    "splitter": "langchain-text-splitters",
    "legacy": "langchain-classic",
}

if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from importlib.metadata import version
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.runnables import RunnableLambda
    prompt = ChatPromptTemplate.from_messages([("human", "{item}")])
    chain = prompt | RunnableLambda(lambda value: value.to_messages()[0].content)
    assert chain.invoke({"item": "N-14"}) == "N-14"
    print("FRAMEWORK: langchain-core " + version("langchain-core"))
else:
    assert len(set(PACKAGES.values())) == 6
    print("MOCK: " + "; ".join(f"{k}={PACKAGES[k]}" for k in ("prompts", "agent", "provider")))
    print("MOCK: " + "; ".join(f"{k}={PACKAGES[k]}" for k in ("utility", "splitter", "legacy")))
