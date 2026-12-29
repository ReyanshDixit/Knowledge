cases = {f"case-{i}": i % 2 for i in range(10)}
baseline = dict(cases)
candidate = dict(cases)
candidate.pop("case-2")
candidate["case-7"] = "timeout"

def report(results):
    return {"total": len(cases),
            "correct": sum(results.get(k) == v for k, v in cases.items()),
            "missing": sum(k not in results for k in cases),
            "timeouts": sum(results.get(k) == "timeout" for k in cases)}

assert report(baseline)["correct"] == 10
assert report(candidate) == {"total": 10, "correct": 8, "missing": 1, "timeouts": 1}
print("MOCK: 8/10 correct, one timeout and one missing; no denominator reduction")
