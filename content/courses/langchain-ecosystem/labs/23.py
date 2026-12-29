def main():
    options = [
        {"id": "unverified-option", "private_deployment": None, "prompt_registry": True, "convenience": 10},
        {"id": "verified-option", "private_deployment": True, "prompt_registry": True, "convenience": 6},
        {"id": "missing-feature", "private_deployment": True, "prompt_registry": False, "convenience": 9},
    ]
    mandatory = ("private_deployment", "prompt_registry")
    eligible = [option for option in options if all(option[field] is True for field in mandatory)]
    blocked = [option for option in options if option not in eligible]
    selected = max(eligible, key=lambda option: option["convenience"]) if eligible else None
    assert selected and selected["id"] == "verified-option"
    assert len(blocked) == 2
    print(f"MOCK decision: eligible={len(eligible)} blocked={len(blocked)} selected={selected['id']}")


if __name__ == "__main__":
    main()
