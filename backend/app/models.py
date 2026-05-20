import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from .database import Base

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String, index=True, nullable=True)
    hospital_clinic = Column(String, nullable=True)
    interaction_date = Column(String, nullable=True)
    products_discussed = Column(String, nullable=True)
    sentiment = Column(String, nullable=True)
    brochures_shared = Column(String, nullable=True)  # Can be yes/no or description
    follow_up_needed = Column(String, nullable=True)   # Can be details or yes/no
    notes = Column(Text, nullable=True)
    ai_summary = Column(Text, nullable=True)
    compliance_status = Column(String, nullable=True)  # Compliant / Warning / Non-Compliant
    compliance_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
