import os
import sys

def stock_request(data):
    return data.get("intent") == "stock"

def label(data):
    if data.get("product") != "N-14":
        raise ValueError("Unknown product")
    return "Notebook N-14"

def units(data):
    if data.get("product") != "N-14":
        raise ValueError("Unknown product")
    return 5

def format_result(results):
    return f"{results['label']} has {results['units']} units"

def clarify(data):
    return "Please clarify"

def mock_route(data):
    if not stock_request(data):
        return clarify(data)
    return format_result({"label": label(data), "units": units(data)})

def mock_stream(data):
    for i, word in enumerate(mock_route(data).split()):
        yield (" " if i else "") + word

stock = {"intent": "stock", "product": "N-14"}
other = {"intent": "unknown", "product": "N-14"}

if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.runnables import RunnableBranch, RunnableLambda, RunnableParallel
    parallel = RunnableParallel(label=RunnableLambda(label), units=RunnableLambda(units))
    route = RunnableBranch((stock_request, parallel | RunnableLambda(format_result)), RunnableLambda(clarify))
    invoke = route.invoke
    joined = "".join(route.stream(stock))
    prefix = "FRAMEWORK (local functions)"
else:
    invoke = mock_route
    joined = "".join(mock_stream(stock))
    prefix = "MOCK"
answer, fallback = invoke(stock), invoke(other)
assert answer == "Notebook N-14 has 5 units"
assert fallback == "Please clarify" and joined == answer
print(f"{prefix}: stock={answer}")
print(f"{prefix}: other={fallback}")
print(f"{prefix}: streamed reconstruction matched")
try:
    invoke({"intent": "stock", "product": "unknown"})
except ValueError:
    print(f"{prefix}: invalid product rejected")
else:
    raise AssertionError("Unknown product accepted")
