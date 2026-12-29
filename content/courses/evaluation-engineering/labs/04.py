actual = ["routine"] * 9 + ["escalation"]
predicted = ["routine"] * 10
classes = ("routine", "escalation")

def ratio(n, d):
    return n / d if d else 0.0

def measures(label, actual, predicted):
    assert len(actual) == len(predicted)
    tp = sum(a == p == label for a, p in zip(actual, predicted))
    fp = sum(a != label and p == label for a, p in zip(actual, predicted))
    fn = sum(a == label and p != label for a, p in zip(actual, predicted))
    return ratio(tp, tp + fp), ratio(tp, tp + fn), ratio(2 * tp, 2 * tp + fp + fn)

scores = [measures(c, actual, predicted) for c in classes]
accuracy = sum(a == p for a, p in zip(actual, predicted)) / len(actual)
macro = sum(f1 for _, _, f1 in scores) / len(classes)
assert accuracy == 0.9 and scores[1][1] == 0
assert round(macro, 3) == 0.474
print(f"MOCK: accuracy={accuracy:.2f}, macro-F1={macro:.3f}, escalation recall={scores[1][1]:.2f}")
