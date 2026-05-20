from langgraph.graph import StateGraph, END
from .state import AgentState
from .nodes import agent_node, tool_node

def should_continue(state):
    """
    Determines whether to route to the tool execution node or to finish.
    """
    messages = state.get("messages", [])
    if not messages:
        return END
        
    last_message = messages[-1]
    # Check if the last message has tool calls
    if hasattr(last_message, "tool_calls") and last_message.tool_calls:
        return "tools"
    return END

# Build the state graph
workflow = StateGraph(AgentState)

# Add our two main nodes
workflow.add_node("agent", agent_node)
workflow.add_node("tools", tool_node)

# Set entry point
workflow.set_entry_point("agent")

# Add conditional routing after agent runs
workflow.add_conditional_edges(
    "agent",
    should_continue,
    {
        "tools": "tools",
        END: END
    }
)

# Route back to the agent after tool execution
workflow.add_edge("tools", "agent")

# Compile the workflow
compiled_graph = workflow.compile()
