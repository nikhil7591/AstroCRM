from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AppointmentCreate(BaseModel):
    client_id: int
    appointment_date: str
    appointment_time: str
    consultation_type: str = "Kundali Reading"
    status: str = "Scheduled"


class AppointmentUpdate(BaseModel):
    client_id: Optional[int] = None
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    consultation_type: Optional[str] = None
    status: Optional[str] = None


class AppointmentResponse(BaseModel):
    id: int
    user_id: int
    client_id: int
    appointment_date: str
    appointment_time: str
    consultation_type: str
    status: str
    created_at: Optional[datetime] = None
    client_name: Optional[str] = None

    class Config:
        from_attributes = True
