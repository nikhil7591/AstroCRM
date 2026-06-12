from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FollowUpCreate(BaseModel):
    client_id: int
    followup_date: str
    followup_note: Optional[str] = None
    status: str = "Pending"


class FollowUpUpdate(BaseModel):
    client_id: Optional[int] = None
    followup_date: Optional[str] = None
    followup_note: Optional[str] = None
    status: Optional[str] = None


class FollowUpResponse(BaseModel):
    id: int
    user_id: int
    client_id: int
    followup_date: str
    followup_note: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None
    client_name: Optional[str] = None

    class Config:
        from_attributes = True
