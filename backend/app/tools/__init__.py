from .log_tool import log_interaction_tool
from .edit_tool import edit_interaction_tool
from .summarize_tool import summarize_interaction_tool
from .followup_tool import followup_recommendation_tool
from .compliance_tool import compliance_checker_tool

ALL_TOOLS = [
    log_interaction_tool,
    edit_interaction_tool,
    summarize_interaction_tool,
    followup_recommendation_tool,
    compliance_checker_tool,
]
