def score(relevant, ranked, allowed, k):
    if len(ranked) != len(set(ranked)):
        raise ValueError("duplicate")
    if not set(ranked) <= allowed:
        raise ValueError("forbidden")
    if not relevant:
        return None, None
    top = ranked[:k]
    rr = next((1 / i for i, item in enumerate(top, 1) if item in relevant), 0)
    return len(set(top) & relevant) / len(relevant), rr

allowed = {"A", "B", "C", "D"}
recall, rr = score({"A", "B"}, ["C", "B", "D"], allowed, 3)
assert (recall, rr) == (0.5, 0.5)
assert score({"A"}, ["C"], allowed, 3) == (0, 0)
assert score(set(), [], allowed, 3) == (None, None)
for invalid in (["B", "B"], ["tenant-B"]):
    try:
        score({"A"}, invalid, allowed, 3)
    except ValueError:
        continue
    raise AssertionError("Invalid ranking")
print(f"MOCK: recall@3={recall:.2f}, RR={rr:.2f}, MRR={rr / 2:.2f}; bad rankings rejected")
