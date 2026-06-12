from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    dob = Column(String(20), nullable=True)
    birth_time = Column(String(20), nullable=True)
    birth_place = Column(String(200), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    appointments = relationship("Appointment", back_populates="client", cascade="all, delete-orphan")
    consultations = relationship("Consultation", back_populates="client", cascade="all, delete-orphan")
    followups = relationship("FollowUp", back_populates="client", cascade="all, delete-orphan")
