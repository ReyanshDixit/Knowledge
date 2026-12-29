baseline = {"quality": 0.8, "unauthorized": 0, "missing": 0, "revision": "stable-v1"}
candidate = {"quality": 0.9, "unauthorized": 1, "missing": 0, "revision": "candidate-v2"}
policy = {"min_quality": 0.8, "max_unauthorized": 0, "max_missing": 0}

def allowed(result):
    return (result["quality"] >= policy["min_quality"]
            and result["unauthorized"] <= policy["max_unauthorized"]
            and result["missing"] <= policy["max_missing"])

assert allowed(baseline) and not allowed(candidate)
assert not allowed(dict(baseline, missing=1))
active = candidate if allowed(candidate) else baseline
assert active["revision"] == "stable-v1" and allowed(active)
print("MOCK: BLOCK unsafe candidate; verified stable-v1 restored")
