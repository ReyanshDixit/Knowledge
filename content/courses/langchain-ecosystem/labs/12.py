import json
import os
import sys

ORDERS = {"O-101": ("alpha", "packed"), "O-202": ("beta", "delivered")}
CALLS = [
    {"name": "order_status", "args": {"order_id": "O-101"}, "id": "call-1"},
    {"name": "order_status", "args": {"order_id": "O-202"}, "id": "call-2"},
    {"name": "cancel_order", "args": {"order_id": "O-101"}, "id": "call-3"},
    {"name": "order_status", "args": {"order_id": 101}, "id": "call-4"},
]

def authorize(call, tenant):
    args = call.get("args")
    if (call.get("name") != "order_status" or not isinstance(args, dict)
            or set(args) != {"order_id"} or not isinstance(args["order_id"], str)):
        return False
    row = ORDERS.get(args["order_id"])
    return row is not None and row[0] == tenant

def mock_status(order_id):
    return ORDERS[order_id][1]

def dispatch(call, tenant, execute):
    if not authorize(call, tenant):
        return {"tool_call_id": call["id"], "status": "denied"}
    return {"tool_call_id": call["id"], "status": execute(call["args"]["order_id"])}

def check(execute):
    results = [dispatch(call, "alpha", execute) for call in CALLS]
    assert [r["status"] for r in results] == ["packed", "denied", "denied", "denied"]
    return results

def framework():
    os.environ["LANGSMITH_TRACING"] = "false"
    os.environ["LANGCHAIN_TRACING_V2"] = "false"
    from langchain_core.tools import tool
    from langchain_core.messages import ToolMessage

    @tool
    def order_status(order_id: str) -> str:
        """Read a synthetic order's status after authorization."""
        return mock_status(order_id)

    results = check(lambda order_id: order_status.invoke({"order_id": order_id}))
    messages = [ToolMessage(content=json.dumps(r), tool_call_id=r["tool_call_id"])
                for r in results]
    assert messages[0].tool_call_id == "call-1"
    print("FRAMEWORK: real LangChain tool and ToolMessage; mock proposals; denial 3")

def mock():
    check(mock_status)
    print("MOCK: allowed status packed; cross-tenant, unknown tool, malformed arguments denied")

if __name__ == "__main__":
    framework() if "--framework" in sys.argv else mock()
