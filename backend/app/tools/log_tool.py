import json
from typing import Optional
from langchain_core.tools import tool

@tool
def log_interaction_tool(
    hcp_name: Optional[str] = None,
    hospital_clinic: Optional[str] = None,
    interaction_date: Optional[str] = None,
    products_discussed: Optional[str] = None,
    sentiment: Optional[str] = None,
    brochures_shared: Optional[str] = None,
    follow_up_needed: Optional[str] = None,
    notes: Optional[str] = None,
) -> str:
    """Logs a new interaction by extracting details such as HCP Name, Hospital/Clinic, Date, Sentiment, Products Discussed, Brochures Shared, Follow-Up Needed, and Notes from the conversation. Use this tool when the user is reporting a new interaction or meeting with an HCP."""
    
    updates = {}
    details_list = []
    
    if hcp_name:
        updates["hcp_name"] = hcp_name
        details_list.append(f"HCP Name: {hcp_name}")
    if hospital_clinic:
        updates["hospital_clinic"] = hospital_clinic
        details_list.append(f"Hospital/Clinic: {hospital_clinic}")
    if interaction_date:
        updates["interaction_date"] = interaction_date
        details_list.append(f"Date: {interaction_date}")
    if products_discussed:
        updates["products_discussed"] = products_discussed
        details_list.append(f"Products Discussed: {products_discussed}")
    if sentiment:
        updates["sentiment"] = sentiment
        details_list.append(f"Sentiment: {sentiment}")
    if brochures_shared:
        updates["brochures_shared"] = brochures_shared
        details_list.append(f"Brochures: {brochures_shared}")
    if follow_up_needed:
        updates["follow_up_needed"] = follow_up_needed
        details_list.append(f"Follow-up: {follow_up_needed}")
    if notes:
        updates["notes"] = notes
        details_list.append(f"Notes: {notes}")
        
    # Automatically generate AI Summary and Follow-Up Action Plan if enough details are present
    if hcp_name or products_discussed or notes:
        from .llm_util import call_groq_llm
        effective_notes = notes or f"Met with {hcp_name or 'HCP'} at {hospital_clinic or 'clinic'} to discuss {products_discussed or 'products'}."
        
        # 1. Generate Automated Summary
        summary_prompt = f"""
You are an expert CRM assistant for a pharmaceutical company. Summarize the following interaction between our sales representative and Healthcare Professional (HCP) {hcp_name or 'unknown'}.

Products Discussed: {products_discussed or 'none'}
Sentiment: {sentiment or 'neutral'}
Detailed Notes:
{effective_notes}

Generate a concise, professional medical CRM summary. Keep it focused on key discussion points, clinical interest, questions raised, and follow-up topics. Limit to 3 sentences.
Do not include any greeting or conversational filler. Return only the summary text.
"""
        try:
            ai_summary = call_groq_llm(summary_prompt).strip()
            if ai_summary and not ai_summary.startswith("Error"):
                updates["ai_summary"] = ai_summary
        except Exception:
            pass

        # 2. Generate Automated Follow-up Recommendation (if not explicitly provided in the prompt)
        if not follow_up_needed:
            followup_prompt = f"""
You are a sales coach for a pharmaceutical representative. Suggest a specific, actionable follow-up action based on the following interaction details:

Products Discussed: {products_discussed or 'none'}
Sentiment: {sentiment or 'neutral'}
Notes: {effective_notes}

Provide one concrete, realistic follow-up action and timing (e.g. 'Schedule follow-up in 2 weeks to share clinical trial data on Product X'). Keep it short, actionable, and professional. Limit to 1-2 sentences. Do not write filler.
"""
            try:
                recommendation = call_groq_llm(followup_prompt).strip()
                if recommendation and not recommendation.startswith("Error"):
                    updates["follow_up_needed"] = recommendation
            except Exception:
                pass

    details_str = ", ".join(details_list) if details_list else "No new details extracted."
    
    result = {
        "field_updates": updates,
        "log": {
            "tool_name": "log_interaction_tool",
            "action": "Log New Interaction",
            "details": f"Logged new interaction parameters: {details_str}"
        }
    }
    return json.dumps(result)
