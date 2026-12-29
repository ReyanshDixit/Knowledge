import os
import sys

def prompt(values):
    return "Describe " + values["product"]

def fake_model(text):
    if text != "Describe N-14":
        raise ValueError("Fixture not supported")
    return "Notebook N-14 is a synthetic item."

def parse(text):
    assert isinstance(text, str)
    return text

def mock_chain(values):
    return parse(fake_model(prompt(values)))

values = {"product": "N-14"}
if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.language_models.fake_chat_models import FakeListChatModel
    from langchain_core.output_parsers import StrOutputParser
    chain = ChatPromptTemplate.from_messages([("human", "Describe {product}")]) | FakeListChatModel(responses=["Notebook N-14 is a synthetic item."]) | StrOutputParser()
    run = chain.invoke
    prefix = "FRAMEWORK (fake model)"
else:
    run = mock_chain
    prefix = "MOCK"
result = run(values)
assert result == "Notebook N-14 is a synthetic item."
print(f"{prefix}: {result}")
try:
    run({})
except KeyError:
    print(f"{prefix}: missing product stopped pipeline")
else:
    raise AssertionError("Missing product accepted")
