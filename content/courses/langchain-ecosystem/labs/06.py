import json
import os
import sys

def validate(record):
    if not isinstance(record, dict) or set(record) != {"product_id", "units"}:
        raise ValueError("Invalid fields")
    if type(record["product_id"]) is not str or type(record["units"]) is not int:
        raise ValueError("Invalid types")
    if record["units"] < 0:
        raise ValueError("Negative inventory")
    if record != {"product_id": "N-14", "units": 5}:
        raise ValueError("Evidence mismatch")
    return record

good = '{"product_id":"N-14","units":5}'
invalid = [
    "{broken",
    '{"product_id":"N-14","units":"5"}',
    '{"product_id":"N-14","units":true}',
    '{"product_id":"N-14","units":-1}',
    '{"product_id":"N-14","units":5,"extra":1}',
    '{"product_id":"N-14","units":7}',
]
if "--framework" in sys.argv:
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.output_parsers import JsonOutputParser
    assert validate(JsonOutputParser().invoke(good))["units"] == 5
    print("FRAMEWORK (local parser): accepted N-14 units=5")
else:
    record = validate(json.loads(good))
    print(f"MOCK: accepted {record['product_id']} units={record['units']}")
    rejected = 0
    for item in invalid:
        try:
            validate(json.loads(item))
        except ValueError:
            rejected += 1
    assert rejected == len(invalid)
    print(f"MOCK: {rejected} invalid or unsupported records rejected")
