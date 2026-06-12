from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.appointment import Appointment
from app.models.client import Client
from app.models.user import User
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate, AppointmentResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/appointments", tags=["Appointments"])


def _to_response(appt, db):
    client = db.query(Client).filter(Client.id == appt.client_id).first()
    return AppointmentResponse(
        id=appt.id,
        user_id=appt.user_id,
        client_id=appt.client_id,
        appointment_date=appt.appointment_date,
        appointment_time=appt.appointment_time,
        consultation_type=appt.consultation_type,
        status=appt.status,
        created_at=appt.created_at,
        client_name=client.name if client else None,
    )


@router.get("", response_model=List[AppointmentResponse])
def list_appointments(
    status: Optional[str] = Query(None),
    client_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Appointment).filter(Appointment.user_id == current_user.id)
    if status:
        query = query.filter(Appointment.status == status)
    if client_id:
        query = query.filter(Appointment.client_id == client_id)
    appointments = query.order_by(Appointment.appointment_date.desc()).all()
    return [_to_response(a, db) for a in appointments]


@router.post("", response_model=AppointmentResponse, status_code=201)
def create_appointment(
    req: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Verify client belongs to user
    client = db.query(Client).filter(Client.id == req.client_id, Client.user_id == current_user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    appt = Appointment(user_id=current_user.id, **req.model_dump())
    db.add(appt)
    db.commit()
    db.refresh(appt)
    return _to_response(appt, db)


@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    appt = db.query(Appointment).filter(
        Appointment.id == appointment_id, Appointment.user_id == current_user.id
    ).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return _to_response(appt, db)


@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: int,
    req: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    appt = db.query(Appointment).filter(
        Appointment.id == appointment_id, Appointment.user_id == current_user.id
    ).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(appt, key, value)

    db.commit()
    db.refresh(appt)
    return _to_response(appt, db)


@router.delete("/{appointment_id}")
def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    appt = db.query(Appointment).filter(
        Appointment.id == appointment_id, Appointment.user_id == current_user.id
    ).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    db.delete(appt)
    db.commit()
    return {"detail": "Appointment deleted"}
