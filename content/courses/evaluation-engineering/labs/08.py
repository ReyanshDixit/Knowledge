answers = {"A": {"days": 14, "words": 60}, "B": {"days": 7, "words": 8}}
rubric = {"reference_days": 7}

def label(answer):
    return int(answer["days"] == rubric["reference_days"])

def grade(order):
    scored = [(label(answers[item]), item) for item in order]
    return max(scored)[1]

assert grade(["A", "B"]) == grade(["B", "A"]) == "B"
synthetic_labels = ["B", "A"]
assert len(set(synthetic_labels)) > 1
print("MOCK: supported concise answer wins; disagreement retained for human review")
