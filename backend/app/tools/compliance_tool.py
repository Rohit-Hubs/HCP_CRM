import json
from typing import Optional
from langchain_core.tools import tool
from .llm_util import call_groq_llm

@tool
def compliance_checker_tool(
    notes: str,
    products_discussed: Optional[str] = "",
) -> str:
    """Analyzes the interaction notes for regulatory and compliance issues in pharmaceutical/medical sales (e.g., detecting off-label claims, unsupported efficacy statements, promising cures, bribery, or kickback-like statements). Use this tool when the user asks to check the interaction for compliance or compliance issues."""
    
    prompt = f"""
You are a pharmaceutical compliance officer. Review the following sales interaction notes for regulatory and compliance violations.
Look for:
1. Unsupported efficacy claims or claiming a drug "cures" a chronic condition.
2. Promotion of a product for an off-label (unapproved) indication.
3. Offering gifts, payments, or incentives to the doctor (kickbacks/bribery).
4. Direct-to-consumer like marketing language.

Products Discussed: {products_discussed or 'none'}
Notes:
{notes}

You must return your assessment in the following format:
Status: <Compliant / Warning / Non-Compliant>
Notes: <Provide a brief explanation of any compliance issues detected and how to correct them. If compliant, say 'No compliance issues detected.'>

Keep the Notes concise and professional. Do not output anything else.
"""
    response = call_groq_llm(prompt).strip()
    
    # Parse status and notes from the LLM response
    status = "Compliant"
    compliance_notes = "No compliance issues detected."
    
    lines = response.split("\n")
    for line in lines:
        if line.lower().startswith("status:"):
            val = line.split(":", 1)[1].strip()
            if "non-compliant" in val.lower():
                status = "Non-Compliant"
            elif "warning" in val.lower():
                status = "Warning"
            else:
                status = "Compliant"
        elif line.lower().startswith("notes:"):
            compliance_notes = line.split(":", 1)[1].strip()
            
    # Fallback if parsing failed
    if not compliance_notes or compliance_notes == "No compliance issues detected.":
        if "compliant" not in response.lower() and ("warning" in response.lower() or "non-compliant" in response.lower()):
            compliance_notes = response
            if "non-compliant" in response.lower():
                status = "Non-Compliant"
            else:
                status = "Warning"

    result = {
        "field_updates": {
            "compliance_status": status,
            "compliance_notes": compliance_notes
        },
        "log": {
            "tool_name": "compliance_checker_tool",
            "action": "Compliance Check",
            "details": f"Compliance status: {status}. Issue details: {compliance_notes[:80]}"
        }
    }
    return json.dumps(result)
