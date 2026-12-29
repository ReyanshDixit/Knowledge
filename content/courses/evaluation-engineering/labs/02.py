families = ("route", "retrieve", "answer", "ticket")
labels = ("routine", ["P-A"], "7 days", "deny")
cases = [{"id": f"{task}-{i}", "group": f"{task}-{i}", "task": task,
          "slice": "edge" if i == 3 else "routine", "source": "policy-v1",
          "expected": label} for task, label in zip(families, labels) for i in range(4)]

def valid(rows):
    ids = [r.get("id") for r in rows]
    return (len(ids) == len(set(ids)) and all(
        {"id", "group", "task", "slice", "source", "expected"} <= r.keys()
        and r["source"] == "policy-v1" and r["task"] in families
        for r in rows))

assert len(cases) == 16 and valid(cases)
assert not valid(cases + [cases[0]])
assert not valid([{k: v for k, v in cases[0].items() if k != "expected"}])
assert not valid([dict(cases[0], source="policy-v0")])
print("MOCK: 16 cases validated; duplicate, missing label and stale revision rejected")
