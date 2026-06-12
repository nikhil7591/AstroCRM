from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ClientCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    dob: Optional[str] = None
    birth_time: Optional[str] = None
    birth_place: Optional[str] = None
    notes: Optional[str] = None


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    dob: Optional[str] = None
    birth_time: Optional[str] = None
    birth_place: Optional[str] = None
    notes: Optional[str] = None


class ClientResponse(BaseModel):
    id: int
    user_id: int
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    dob: Optional[str] = None
    birth_time: Optional[str] = None
    birth_place: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
