from decimal import Decimal
from math import ceil

INPUT = Decimal("2")
OUTPUT = Decimal("6")
MILLION = Decimal("1000000")


def estimate(tokens_in, tokens_out):
    if tokens_in is None or tokens_out is None:
        return None
    assert tokens_in >= 0 and tokens_out >= 0
    return (Decimal(tokens_in) * INPUT + Decimal(tokens_out) * OUTPUT) / MILLION


def main():
    print("MOCK: synthetic usage, prices and latency")
    children = [
        {"id": "model-1", "in": 800, "out": 100},
        {"id": "model-2", "in": 200, "out": 50},
    ]
    assert len({x["id"] for x in children}) == len(children)
    total = sum(estimate(x["in"], x["out"]) for x in children)
    root_duration_ms = 160
    series = sorted([80, 90, 100, 120, root_duration_ms])
    p95 = series[ceil(0.95 * len(series)) - 1]
    assert total == Decimal("0.0029")
    assert p95 == 160
    assert estimate(None, 50) is None
    print("input tokens: 1000; output tokens: 150")
    print(f"estimated model cost (USD): {total:.4f}")
    print(f"nearest-rank p95 (sample n=5): {p95} ms")
    print("missing usage: UNKNOWN; never zero by default")


if __name__ == "__main__":
    main()
