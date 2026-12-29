from collections import deque


def accept(queue, completed, run_id, limit):
    if run_id in completed or run_id in queue:
        return "duplicate"
    if len(queue) >= limit:
        return "busy"
    queue.append(run_id)
    return "accepted"


def work(queue, completed, run_id):
    if run_id in completed:
        return completed[run_id]
    assert queue and queue[0] == run_id
    queue.popleft()
    completed[run_id] = "receipt:" + run_id
    return completed[run_id]


def main():
    print("MOCK: in-memory deployment control flow")
    queue = deque()
    completed = {}
    assert accept(queue, completed, "run-1", 1) == "accepted"
    assert accept(queue, completed, "run-1", 1) == "duplicate"
    assert accept(queue, completed, "run-2", 1) == "busy"
    first = work(queue, completed, "run-1")
    assert work(queue, completed, "run-1") == first
    assert accept(queue, completed, "run-1", 1) == "duplicate"
    assert not queue
    assert len(completed) == 1
    assert accept(queue, completed, "run-2", 1) == "accepted"
    active_revision = "v1"
    candidate_ready = False
    if candidate_ready:
        active_revision = "v2"
    assert active_revision == "v1"
    print("queue full: backpressure; duplicate: one receipt")
    print("retry after completion: accepted")
    print("candidate unhealthy: keep known-good v1")


if __name__ == "__main__":
    main()
