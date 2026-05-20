import json
from typing import Optional
from langchain_core.tools import tool
from .llm_util import call_groq_llm

@tool
def summarize_interaction_tool(
    notes: str,
    hcp_name: Optional[str] = "",
    products_discussed: Optional[str] = "",
    sentiment: Optional[str] = "",
) -> str:
    """Generates a concise, professional medical CRM summary based on the provided notes and interaction details. Use this tool when the user asks to summarize the interaction or generate a summary."""
    
    prompt = f"""
You are an expert CRM assistant for a pharmaceutical company. Summarize the following interaction between our sales representative and Healthcare Professional (HCP) {hcp_name or 'unknown'}.

Products Discussed: {products_discussed or 'none'}
Sentiment: {sentiment or 'neutral'}
Detailed Notes:
{notes}

Generate a concise, professional medical CRM summary. Keep it focused on key discussion points, clinical interest, questions raised, and follow-up topics. Limit to 3 sentences.
Do not include any greeting or conversational filler. Return only the summary text.
"""
    summary = call_groq_llm(prompt).strip()
    
    result = {
        "field_updates": {
            "ai_summary": summary
        },
        "log": {
            "tool_name": "summarize_interaction_tool",
            "action": "Summarize Interaction",
            "details": f"Generated summary: '{summary[:60]}...'"
        }
    }
    return json.dumps(result)
