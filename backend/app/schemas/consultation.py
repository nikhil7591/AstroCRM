from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ConsultationCreate(BaseModel):
    client_id: int
    appointment_id: Optional[int] = None
    consultation_notes: Optional[str] = None
    ai_summary: Optional[str] = None


class ConsultationUpdate(BaseModel):
    client_id: Optional[int] = None
    appointment_id: Optional[int] = None
    consultation_notes: Optional[str] = None
    ai_summary: Optional[str] = None


class ConsultationResponse(BaseModel):
    id: int
    user_id: int
    client_id: int
    appointment_id: Optional[int] = None
    consultation_notes: Optional[str] = None
    ai_summary: Optional[str] = None
    created_at: Optional[datetime] = None
    client_name: Optional[str] = None

    class Config:
        from_attributes = True
