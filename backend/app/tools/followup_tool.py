import json
from typing import Optional
from langchain_core.tools import tool
from .llm_util import call_groq_llm

@tool
def followup_recommendation_tool(
    notes: str,
    products_discussed: Optional[str] = "",
    sentiment: Optional[str] = "",
) -> str:
    """Suggests the next sales action or follow-up recommendation based on the discussed products, HCP sentiment, and notes. Use this tool when the user asks for recommendations or what follow-up action to perform next."""
    
    prompt = f"""
You are a sales coach for a pharmaceutical representative. Suggest a specific, actionable follow-up action based on the following interaction details:

Products Discussed: {products_discussed or 'none'}
Sentiment: {sentiment or 'neutral'}
Notes: {notes}

Provide one concrete, realistic follow-up action and timing (e.g. 'Schedule follow-up in 2 weeks to share clinical trial data on Product X'). Keep it short, actionable, and professional. Limit to 1-2 sentences. Do not write filler.
"""
    recommendation = call_groq_llm(prompt).strip()
    
    result = {
        "field_updates": {
            "follow_up_needed": recommendation
        },
        "log": {
            "tool_name": "followup_recommendation_tool",
            "action": "Recommend Follow-up Action",
            "details": f"Recommended action: '{recommendation}'"
        }
    }
    return json.dumps(result)
