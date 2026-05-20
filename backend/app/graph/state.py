from typing import TypedDict, List, Annotated
import operator
from langchain_core.messages import BaseMessage
from ..schemas import FormState, ToolLog

class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], operator.add]
    form_state: FormState
    tool_logs: Annotated[List[ToolLog], operator.add]
    reply: str
