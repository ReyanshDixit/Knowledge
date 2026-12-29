traces = [
    [{"span": "retrieve", "status": "miss"}, {"span": "answer", "status": "unsupported"}],
    [{"span": "retrieve", "status": "ok"}, {"span": "authorize", "status": "denied"}],
]

def first_boundary(events):
    return next((e["span"] for e in events if e["status"] != "ok"), None)

assert first_boundary(traces[0]) == "retrieve"
assert first_boundary(traces[1]) == "authorize"
assert first_boundary([{"span": "retrieve", "status": "ok"}]) is None
print("MOCK: first boundaries retrieve and authorize; expected denial is not a retrieval failure")
