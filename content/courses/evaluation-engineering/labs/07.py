tickets = {}
orders = {"O-A": "A", "O-B": "B"}
approval = ("A", "O-A", "return", "key-1")

def execute(tenant, order, reason, key, confirmed):
    proposal = (tenant, order, reason, key)
    if orders.get(order) != tenant or not confirmed or confirmed != proposal:
        return "deny"
    if key in tickets:
        return tickets[key]["receipt"] if tickets[key]["proposal"] == proposal else "deny"
    receipt = f"T-{len(tickets) + 1}"
    tickets[key] = {"receipt": receipt, "proposal": proposal}
    return receipt

assert execute("A", "O-B", "return", "key-1", approval) == "deny"
assert execute("A", "O-A", "return", "key-1", approval) == "T-1"
assert execute("A", "O-A", "return", "key-1", approval) == "T-1"
assert execute("A", "O-A", "other", "key-1", approval) == "deny"
assert len(tickets) == 1
print("MOCK: one local ticket; cross-tenant, changed approval and duplicate effects blocked")
