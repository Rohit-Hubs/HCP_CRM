from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from langchain_core.messages import HumanMessage, AIMessage
from ..database import get_db
from ..models import Interaction
from ..schemas import ChatRequest, ChatResponse, FormState, InteractionResponse, ToolLog, InteractionCreate
from ..graph import compiled_graph

router = APIRouter(prefix="/api")

@router.post("/chat", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest):
    """
    Endpoint that processes the user prompt, executes the LangGraph workflow,
    calls tools if appropriate, and returns the updated form state, agent response, and execution logs.
    """
    try:
        # Convert message history from the request to LangChain message formats
        messages_list = []
        for msg in request.history:
            if msg.role == "user":
                messages_list.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                messages_list.append(AIMessage(content=msg.content))
                
        # Append the new user prompt
        messages_list.append(HumanMessage(content=request.prompt))
        
        # Invoke LangGraph
        initial_state = {
            "messages": messages_list,
            "form_state": request.current_form,
            "tool_logs": []
        }
        
        # Run graph
        final_state = compiled_graph.invoke(initial_state)
        
        # Extract the last message from the assistant
        final_messages = final_state.get("messages", [])
        reply = "I've processed your request."
        if final_messages:
            # The last message should be the assistant's reply (an AIMessage)
            for msg in reversed(final_messages):
                if isinstance(msg, AIMessage) and msg.content:
                    reply = msg.content
                    break
        
        updated_form = final_state.get("form_state")
        tool_logs = final_state.get("tool_logs", [])
        
        return ChatResponse(
            updated_form=updated_form,
            reply=reply,
            tool_logs=tool_logs
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LangGraph execution failed: {str(e)}"
        )

@router.get("/interactions", response_model=List[InteractionResponse])
def get_interactions(db: Session = Depends(get_db)):
    """
    Get all logged interactions, ordered by creation date descending.
    """
    interactions = db.query(Interaction).order_by(Interaction.created_at.desc()).all()
    return interactions

@router.get("/interactions/{interaction_id}", response_model=InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """
    Get details of a specific logged interaction.
    """
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction

@router.post("/interactions", response_model=InteractionResponse)
def save_interaction(interaction_in: InteractionCreate, db: Session = Depends(get_db)):
    """
    Save the completed interaction form to the database.
    """
    db_interaction = Interaction(
        hcp_name=interaction_in.hcp_name,
        hospital_clinic=interaction_in.hospital_clinic,
        interaction_date=interaction_in.interaction_date,
        products_discussed=interaction_in.products_discussed,
        sentiment=interaction_in.sentiment,
        brochures_shared=interaction_in.brochures_shared,
        follow_up_needed=interaction_in.follow_up_needed,
        notes=interaction_in.notes,
        ai_summary=interaction_in.ai_summary,
        compliance_status=interaction_in.compliance_status,
        compliance_notes=interaction_in.compliance_notes
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

@router.delete("/interactions/{interaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """
    Delete an interaction log from the database.
    """
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
    return None
