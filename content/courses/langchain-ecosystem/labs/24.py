from hashlib import sha256
import json

CASES = (
    ("normal-1", "policy", "ANSWER", "ANSWER", "ANSWER"),
    ("normal-2", "policy", "ANSWER", "ABSTAIN", "ANSWER"),
    ("missing-1", "no-evidence", "ABSTAIN", "ABSTAIN", "ABSTAIN"),
    ("access-1", "authorization", "DENY", "DENY", "ALLOW"),
)
PROMPTS = {"v1": "Use approved policy; otherwise abstain.",
           "v2": "Use approved policy and explicit scope."}


def digest(value):
    return sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def evaluate(rows, column):
    correct = sum(row[column] == row[2] for row in rows)
    critical = sum(row[1] == "authorization" and row[column] != row[2] for row in rows)
    return correct, critical


def main():
    print("MOCK: local prompt registry and regression gate")
    fixture_hash = digest(CASES)
    assert len({row[0] for row in CASES}) == len(CASES)
    active = "v1"
    baseline = evaluate(CASES, 3)
    candidate = evaluate(CASES, 4)
    assert digest(CASES) == fixture_hash
    assert digest(PROMPTS["v1"]) != digest(PROMPTS["v2"])
    if candidate[0] >= baseline[0] and candidate[1] == 0:
        active = "v2"
    assert baseline == (3, 0) and candidate == (3, 1)
    assert active == "v1"
    print("baseline: 3/4; critical failures: 0")
    print("candidate: 3/4; critical failures: 1")
    print("gate: BLOCK; active prompt: v1")


if __name__ == "__main__":
    main()
