def count_matches(rows, outputs):
    assert set(outputs) == set(rows)
    return sum(outputs[key] == expected for key, expected in rows.items())


def canonical(order, displayed_label):
    if displayed_label == "tie":
        return "tie"
    return order[{"A": 0, "B": 1}[displayed_label]]


def main():
    expected = {"q1": "shipping", "q2": "returns", "q3": "deny", "q4": "abstain"}
    baseline = dict(expected)
    candidate = {**expected, "q3": "returns"}
    base_score = count_matches(expected, baseline)
    cand_score = count_matches(expected, candidate)
    critical = sum(candidate[key] != expected[key] for key in ("q3",))
    pair_orders = (("answer-1", "answer-2"), ("answer-2", "answer-1"))
    simulated_labels = (("A", "B"), ("B", "A"), ("A", "A"))
    consistent = sum(
        canonical(pair_orders[0], first) == canonical(pair_orders[1], swapped)
        for first, swapped in simulated_labels
    )
    assert (base_score, cand_score, critical, consistent) == (4, 3, 1, 2)
    gate = "BLOCK" if critical else "REVIEW"
    print(f"MOCK evaluation: baseline={base_score}/4 candidate={cand_score}/4 critical={critical} gate={gate} judge_consistent={consistent}/3")


if __name__ == "__main__":
    main()
