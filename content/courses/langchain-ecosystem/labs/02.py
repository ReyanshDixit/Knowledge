import os
import sys

def normalize(provider, feature="text"):
    if feature != "text":
        raise ValueError("Unsupported capability")
    if provider == "adapter-a":
        native = {"content": "Notebook N-14", "total_tokens": 12}
        return {"text": native["content"], "usage": native["total_tokens"]}
    if provider == "adapter-b":
        native = {"message": {"text": "Notebook N-14"}}
        return {"text": native["message"]["text"], "usage": None}
    raise ValueError("Unknown adapter")

if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.language_models.fake_chat_models import FakeListChatModel
    from langchain_core.messages import HumanMessage
    reply = FakeListChatModel(responses=["Notebook N-14"]).invoke(
        [HumanMessage(content="Describe N-14")]
    )
    assert reply.content == "Notebook N-14"
    print("FRAMEWORK (fake model): " + reply.content)
else:
    for provider in ("adapter-a", "adapter-b"):
        result = normalize(provider)
        assert result["text"] == "Notebook N-14"
        assert result["usage"] == (12 if provider == "adapter-a" else None)
        usage = result["usage"] if result["usage"] is not None else "unknown"
        print(f"MOCK: {provider} text={result['text']} usage={usage}")
    try:
        normalize("adapter-a", "tool_call")
    except ValueError:
        print("MOCK: unsupported capability rejected")
    else:
        raise AssertionError("Unsupported feature allowed")
