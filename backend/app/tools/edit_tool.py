import json
from typing import Optional
from langchain_core.tools import tool

@tool
def edit_interaction_tool(
    hcp_name: Optional[str] = None,
    hospital_clinic: Optional[str] = None,
    interaction_date: Optional[str] = None,
    products_discussed: Optional[str] = None,
    sentiment: Optional[str] = None,
    brochures_shared: Optional[str] = None,
    follow_up_needed: Optional[str] = None,
    notes: Optional[str] = None,
) -> str:
    """Updates specific fields of the current interaction. Use this tool when the user wants to correct, edit, or modify specific fields they already logged (e.g. 'Actually the doctor was Dr John and sentiment negative'). Only provide parameters for fields that the user explicitly wants to change or correct."""
    
    updates = {}
    details_list = []
    
    if hcp_name is not None:
        updates["hcp_name"] = hcp_name
        details_list.append(f"HCP Name -> {hcp_name}")
    if hospital_clinic is not None:
        updates["hospital_clinic"] = hospital_clinic
        details_list.append(f"Hospital/Clinic -> {hospital_clinic}")
    if interaction_date is not None:
        updates["interaction_date"] = interaction_date
        details_list.append(f"Date -> {interaction_date}")
    if products_discussed is not None:
        updates["products_discussed"] = products_discussed
        details_list.append(f"Products Discussed -> {products_discussed}")
    if sentiment is not None:
        updates["sentiment"] = sentiment
        details_list.append(f"Sentiment -> {sentiment}")
    if brochures_shared is not None:
        updates["brochures_shared"] = brochures_shared
        details_list.append(f"Brochures -> {brochures_shared}")
    if follow_up_needed is not None:
        updates["follow_up_needed"] = follow_up_needed
        details_list.append(f"Follow-up -> {follow_up_needed}")
    if notes is not None:
        updates["notes"] = notes
        details_list.append(f"Notes -> {notes}")
        
    details_str = ", ".join(details_list) if details_list else "No fields specified for editing."
    
    result = {
        "field_updates": updates,
        "log": {
            "tool_name": "edit_interaction_tool",
            "action": "Edit Interaction Fields",
            "details": f"Modified fields: {details_str}"
        }
    }
    return json.dumps(result)
