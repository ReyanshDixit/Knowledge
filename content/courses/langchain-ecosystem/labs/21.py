import os
import sys


def mock():
    prompts = {1: "answer from provided evidence", 2: "abstain if evidence missing", 3: "unreviewed"}
    production_label = 2
    pinned_version = 2
    observations = [
        ("root", None, "request"),
        ("retrieve", "root", []),
        ("answer", "root", "not enough evidence"),
    ]
    assert prompts[production_label] == prompts[pinned_version]
    production_label = 3
    assert production_label != pinned_version
    assert prompts[pinned_version] == "abstain if evidence missing"
    assert all(parent == "root" for _, parent, _ in observations[1:])
    score = int(observations[-1][2] == "not enough evidence")
    assert score == 1
    print(f"MOCK Langfuse: observations={len(observations)} prompt_version={pinned_version} score={score} pinned=true")


def live():
    required = ("LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY", "LANGFUSE_BASE_URL")
    if not all(os.environ.get(name) for name in required):
        raise SystemExit("Set Langfuse environment variables for an approved private compatible project.")
    from langfuse import get_client

    client = get_client()
    try:
        with client.start_as_current_observation(as_type="span", name="synthetic-request") as root:
            root.update(input={"case": "synthetic-no-evidence"}, metadata={"prompt_version": 2})
            with client.start_as_current_observation(as_type="span", name="synthetic-retrieval") as retrieval:
                retrieval.update(output={"allowed_ids": []})
            with client.start_as_current_observation(as_type="span", name="synthetic-answer") as answer:
                answer.update(output={"answer": "not enough evidence"})
            root.update(output={"status": "abstained"})
        client.flush()
        print("LIVE synthetic request completed; flush requested; verify the private dashboard.")
    finally:
        client.shutdown()


if __name__ == "__main__":
    if "--live" in sys.argv:
        live()
    else:
        mock()
