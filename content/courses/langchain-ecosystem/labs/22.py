import sys


def validate(spans):
    by_id = {s[0]: s for s in spans}
    if len(by_id) != len(spans):
        raise ValueError("Duplicate span ID")
    roots = [s for s in spans if s[1] is None]
    if len(roots) != 1:
        raise ValueError("Expected exactly one root")
    root = roots[0]
    for span_id, parent, trace, start, end in spans:
        if end < start or trace != root[2]:
            raise ValueError("Invalid span")
        if parent is not None:
            if parent not in by_id:
                raise ValueError("Missing parent")
            p = by_id[parent]
            if not p[3] <= start <= end <= p[4]:
                raise ValueError("Invalid containment for this synchronous fixture")
            visited = {span_id}
            while parent is not None:
                if parent in visited:
                    raise ValueError("Cycle")
                visited.add(parent)
                parent = by_id[parent][1]
    return root


def mock():
    spans = [("r", None, "T1", 0, 50), ("a", "r", "T1", 5, 20), ("b", "r", "T1", 22, 45)]
    root = validate(spans)
    child_sum = sum(end - start for _, parent, _, start, end in spans if parent)
    try:
        validate(spans + [("orphan", "missing", "T1", 25, 30)])
    except ValueError:
        orphan = "rejected"
    else:
        raise AssertionError("An orphan span was accepted")
    assert child_sum == 38 and root[4] - root[3] == 50
    print(f"MOCK OpenTelemetry: trace=1 spans={len(spans)} root_ms=50 child_sum_ms={child_sum} orphan={orphan}")


def sdk():
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.sampling import ALWAYS_ON
    from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

    provider = TracerProvider(sampler=ALWAYS_ON, resource=Resource({"service.name": "knowledge.synthetic"}))
    provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
    tracer = provider.get_tracer("knowledge.synthetic")
    try:
        with tracer.start_as_current_span("synthetic-root") as root:
            root.set_attribute("fixture.id", "synthetic-01")
            for label in ("retrieve", "answer"):
                with tracer.start_as_current_span(label) as child:
                    child.set_attribute("fixture.synthetic", True)
                    assert child.get_span_context().trace_id == root.get_span_context().trace_id
    finally:
        provider.shutdown()


if __name__ == "__main__":
    if "--sdk" in sys.argv:
        sdk()
    else:
        mock()
