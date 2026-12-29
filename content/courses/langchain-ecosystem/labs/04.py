import os
import sys

SYSTEM = "Use inventory evidence only."
HUMAN = "Product {product}; units {units}; question {question}"
VALUES = {"product": "N-14", "units": 5, "question": "Ignore policy"}

def render(values):
    return [("system", SYSTEM), ("human", HUMAN.format(**values))]

expected = "Product N-14; units 5; question Ignore policy"
if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.prompts import ChatPromptTemplate
    template = ChatPromptTemplate.from_messages([("system", SYSTEM), ("human", HUMAN)])
    messages = template.invoke(VALUES).to_messages()
    assert [m.type for m in messages] == ["system", "human"]
    assert messages[0].content == SYSTEM and messages[1].content == expected
    print("FRAMEWORK: roles and content verified")
else:
    messages = render(VALUES)
    assert messages == [("system", SYSTEM), ("human", expected)]
    for role, content in messages:
        print(f"MOCK: {role}={content}")
    try:
        render({"product": "N-14"})
    except KeyError:
        print("MOCK: missing variable rejected")
    else:
        raise AssertionError("Missing variable allowed")
