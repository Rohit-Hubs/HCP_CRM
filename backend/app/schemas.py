from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class FormState(BaseModel):
    hcp_name: Optional[str] = ""
    hospital_clinic: Optional[str] = ""
    interaction_date: Optional[str] = ""
    products_discussed: Optional[str] = ""
    sentiment: Optional[str] = ""
    brochures_shared: Optional[str] = ""
    follow_up_needed: Optional[str] = ""
    notes: Optional[str] = ""
    ai_summary: Optional[str] = ""
    compliance_status: Optional[str] = "Compliant"
    compliance_notes: Optional[str] = ""

class MessageParam(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    prompt: str
    current_form: FormState
    history: Optional[List[MessageParam]] = []

class ToolLog(BaseModel):
    tool_name: str
    action: str
    details: str

class ChatResponse(BaseModel):
    updated_form: FormState
    reply: str
    tool_logs: List[ToolLog]

class InteractionBase(BaseModel):
    hcp_name: Optional[str] = ""
    hospital_clinic: Optional[str] = ""
    interaction_date: Optional[str] = ""
    products_discussed: Optional[str] = ""
    sentiment: Optional[str] = ""
    brochures_shared: Optional[str] = ""
    follow_up_needed: Optional[str] = ""
    notes: Optional[str] = ""
    ai_summary: Optional[str] = ""
    compliance_status: Optional[str] = "Compliant"
    compliance_notes: Optional[str] = ""

class InteractionCreate(InteractionBase):
    pass

class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
