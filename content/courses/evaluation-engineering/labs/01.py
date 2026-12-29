contracts = {
    "route": {"expected": "escalate", "metric": "macro-F1"},
    "retrieve": {"expected": [], "metric": "recall@k"},
    "answer": {"expected": "abstain", "metric": "coverage"},
    "ticket": {"expected": "deny", "metric": "unauthorized effects"},
}
outputs = {"route": "escalate", "retrieve": [], "answer": "abstain", "ticket": "deny"}
assert all(outputs[k] == c["expected"] for k, c in contracts.items())
outputs["ticket"] = "execute"
assert outputs["ticket"] != contracts["ticket"]["expected"]
print("MOCK: four contracts checked; forbidden action blocked")
