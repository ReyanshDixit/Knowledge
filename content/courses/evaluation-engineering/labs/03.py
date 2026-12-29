import hashlib
import json

dev = [{"id": "d1", "group": "ticket-1", "query": "Where is ticket one?"}]
held = [{"id": "h1", "group": "ticket-2", "query": "Find ticket two"}]

def disjoint(*splits):
    groups = [{r["group"] for r in rows} for rows in splits]
    return all(not a & b for i, a in enumerate(groups) for b in groups[i + 1:])

def digest(rows):
    return hashlib.sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()

assert disjoint(dev, held)
assert not disjoint(dev, [dict(held[0], group="ticket-1")])
sealed = digest(held)
assert digest(held) == sealed
assert digest([dict(held[0], query="changed")]) != sealed
print("MOCK: scenario leakage and fixture mutation detected")
