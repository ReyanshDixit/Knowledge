import os
import re
import sys

STOCK = {"N-14": 5}

def validate(product):
    if not isinstance(product, str) or not re.fullmatch(r"N-[0-9]{2}", product):
        raise ValueError("Invalid product")
    return product

def lookup(product):
    if product not in STOCK:
        raise LookupError("Not found")
    return product, STOCK[product]

def format_answer(record):
    product, count = record
    return f"{product} has {count} units (inventory:{product})"

def plain(product):
    return format_answer(lookup(validate(product)))

def checks(run, prefix):
    result = run("N-14")
    assert result == "N-14 has 5 units (inventory:N-14)"
    for product, expected in [("other", ValueError), ("N-99", LookupError)]:
        try:
            run(product)
        except expected:
            continue
        raise AssertionError("Invalid case succeeded")
    print(prefix + ": " + result)
    print(prefix + ": invalid and missing products blocked")

if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.runnables import RunnableLambda
    chain = RunnableLambda(validate) | RunnableLambda(lookup) | RunnableLambda(format_answer)
    checks(chain.invoke, "FRAMEWORK (deterministic local data)")
else:
    checks(plain, "MOCK")
