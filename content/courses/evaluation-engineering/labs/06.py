evidence = {"P-A": {"return_days": 7}}

def score(query_answerable, claim, citation):
    if claim is None:
        return {"membership": None, "supported": None,
                "correct_abstention": not query_answerable, "false_refusal": query_answerable}
    membership = citation in evidence
    supported = membership and evidence[citation]["return_days"] == claim
    return {"membership": membership, "supported": supported,
            "correct_abstention": False, "false_refusal": False}

wrong = score(True, 14, "P-A")
assert wrong["membership"] and not wrong["supported"]
assert score(False, None, None)["correct_abstention"]
assert score(True, None, None)["false_refusal"]
assert score(True, 7, "P-A")["supported"]
print("MOCK: valid citation with false claim detected; abstention and false refusal separated")
