import json
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, ToolMessage
from ..config import settings
from ..tools import ALL_TOOLS
from ..schemas import FormState, ToolLog

# Helper to initialize the LLM dynamically on each invocation
def get_llm_with_tools():
    from dotenv import load_dotenv
    import os
    load_dotenv(override=True)
    api_key = os.getenv("GROQ_API_KEY", "") or settings.GROQ_API_KEY
    
    llm = ChatGroq(
        model_name="llama-3.1-8b-instant",
        groq_api_key=api_key,
        temperature=0.1
    )
    return llm.bind_tools(ALL_TOOLS)


def agent_node(state):
    """
    The agent node. It prepares the system instructions containing the current form state,
    and runs the Groq LLM with tools bound to it.
    """
    messages = state.get("messages", [])
    form_state = state.get("form_state")
    
    # Create System message containing the current form state to keep the agent in sync
    system_instruction = f"""You are an AI-first CRM assistant for pharmaceutical sales representatives.
Your task is to help the sales representative log, update, summarize, and verify interactions with Healthcare Professionals (HCPs).

The current state of the CRM form is:
- HCP Name: {form_state.hcp_name or "Not set"}
- Hospital/Clinic: {form_state.hospital_clinic or "Not set"}
- Date: {form_state.interaction_date or "Not set"}
- Products Discussed: {form_state.products_discussed or "Not set"}
- Sentiment: {form_state.sentiment or "Not set"}
- Brochure Shared: {form_state.brochures_shared or "Not set"}
- Follow-Up Needed: {form_state.follow_up_needed or "Not set"}
- Notes: {form_state.notes or "Not set"}
- AI Summary: {form_state.ai_summary or "Not set"}
- Compliance Status: {form_state.compliance_status or "Compliant"}
- Compliance Notes: {form_state.compliance_notes or "No compliance issues detected."}

CRITICAL RULES:
1. The user CANNOT edit the form fields manually. They only converse with you, and you must use tools to update the form.
2. Select the most appropriate tool to handle the user request:
   - For entering new interaction details, use `log_interaction_tool`. Make sure to extract notes, HCP name, date, sentiment, products, brochures, and follow-ups.
   - For correcting or updating specific fields, use `edit_interaction_tool`. Keep other fields intact.
   - For summarizing the interaction, use `summarize_interaction_tool` (pass the current notes, hcp_name, products, and sentiment).
   - For recommending follow-up actions, use `followup_recommendation_tool` (pass the notes, products, and sentiment).
   - For compliance checks, use `compliance_checker_tool` (pass the notes and products).
3. After a tool runs, you will receive its output. Frame a short, professional response explaining what fields were updated or what was found.
4. Keep responses brief, clear, and professional.
"""
    
    # Prepend system instruction to the messages list
    full_messages = [SystemMessage(content=system_instruction)] + messages
    
    llm_with_tools = get_llm_with_tools()
    response = llm_with_tools.invoke(full_messages)
    
    return {
        "messages": [response]
    }

def tool_node(state):
    """
    Executes tool calls, merges field updates into form_state, and records tool execution logs.
    """
    messages = state.get("messages", [])
    last_message = messages[-1]
    
    form_state = state.get("form_state")
    # Convert form_state to dict if it's a Pydantic object
    if hasattr(form_state, "model_dump"):
        form_dict = form_state.model_dump()
    elif hasattr(form_state, "dict"):
        form_dict = form_state.dict()
    else:
        form_dict = dict(form_state)
        
    tool_logs = []
    tool_messages = []
    
    # Map of tool names to actual functions
    tool_map = {tool.name: tool for tool in ALL_TOOLS}
    
    for tool_call in last_message.tool_calls:
        tool_name = tool_call["name"]
        tool_args = tool_call["args"]
        tool_id = tool_call["id"]
        
        # If the tool is summarize, follow-up, or compliance check, let's inject current form data if not provided in args
        if tool_name in ["summarize_interaction_tool", "followup_recommendation_tool", "compliance_checker_tool"]:
            if "notes" not in tool_args or not tool_args["notes"]:
                tool_args["notes"] = form_dict.get("notes", "")
            if "products_discussed" not in tool_args and "products" not in tool_args:
                tool_args["products_discussed"] = form_dict.get("products_discussed", "")
            if "sentiment" not in tool_args:
                tool_args["sentiment"] = form_dict.get("sentiment", "")
            if tool_name == "summarize_interaction_tool" and "hcp_name" not in tool_args:
                tool_args["hcp_name"] = form_dict.get("hcp_name", "")
        
        # Invoke the tool
        tool_func = tool_map.get(tool_name)
        if tool_func:
            try:
                tool_result_str = tool_func.invoke(tool_args)
                tool_result = json.loads(tool_result_str)
                
                # Merge updates into the form dictionary
                updates = tool_result.get("field_updates", {})
                for key, val in updates.items():
                    if val is not None:
                        form_dict[key] = val
                
                # Record log
                log_data = tool_result.get("log", {})
                tool_logs.append(ToolLog(
                    tool_name=log_data.get("tool_name", tool_name),
                    action=log_data.get("action", "Execution"),
                    details=log_data.get("details", "")
                ))
                
                tool_messages.append(ToolMessage(
                    content=tool_result_str,
                    tool_call_id=tool_id
                ))
            except Exception as e:
                error_msg = f"Error executing tool {tool_name}: {str(e)}"
                tool_messages.append(ToolMessage(
                    content=json.dumps({"error": error_msg}),
                    tool_call_id=tool_id
                ))
                tool_logs.append(ToolLog(
                    tool_name=tool_name,
                    action="Execution Error",
                    details=error_msg
                ))
        else:
            error_msg = f"Tool {tool_name} not found."
            tool_messages.append(ToolMessage(
                content=json.dumps({"error": error_msg}),
                tool_call_id=tool_id
            ))
            
    # Return updated fields, logs, and the tool messages to append to conversation
    return {
        "messages": tool_messages,
        "form_state": FormState(**form_dict),
        "tool_logs": tool_logs
    }
