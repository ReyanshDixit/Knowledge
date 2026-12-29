import os
import sys

def describe(item):
    if item not in ("N-14", "N-20"):
        raise ValueError("Unknown item")
    return "Notebook " + item

class MockRunnable:
    def invoke(self, item):
        return describe(item)

    def batch(self, items):
        return [self.invoke(item) for item in items]

if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.runnables import RunnableLambda
    runnable = RunnableLambda(describe)
    prefix = "FRAMEWORK (local function)"
else:
    runnable = MockRunnable()
    prefix = "MOCK"
one = runnable.invoke("N-14")
many = runnable.batch(["N-14", "N-20"])
assert one == "Notebook N-14" and many == ["Notebook N-14", "Notebook N-20"]
print(f"{prefix}: invoke={one}")
print(f"{prefix}: batch={','.join(many)}")
try:
    runnable.invoke("unknown")
except ValueError:
    print(f"{prefix}: malformed input rejected")
else:
    raise AssertionError("Malformed input accepted")
