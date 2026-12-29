from collections import Counter

human = ["A", "B"] * 10
first = human.copy()
first[:3] = ["B", "A", "B"]
swapped = ["B" if x == "A" else "A" for x in first]
swapped[:3] = first[:3]
canonical = ["B" if x == "A" else "A" for x in swapped]
agreement = sum(a == b for a, b in zip(human, first)) / len(human)
inconsistent = sum(a != b for a, b in zip(first, canonical)) / len(human)
h, m = Counter(human), Counter(first)
expected = sum(h[k] * m[k] for k in h.keys() | m.keys()) / len(human) ** 2
kappa = (agreement - expected) / (1 - expected) if expected != 1 else None
assert agreement == 0.85 and inconsistent == 0.15
assert kappa is not None and inconsistent > 0.10
print(f"MOCK: agreement={agreement:.2f}, inconsistency={inconsistent:.2f}, kappa={kappa:.2f}; advisory only")
