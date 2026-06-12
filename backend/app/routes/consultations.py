from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.consultation import Consultation
from app.models.client import Client
from app.models.user import User
from app.schemas.consultation import ConsultationCreate, ConsultationUpdate, ConsultationResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/consultations", tags=["Consultations"])


def _to_response(consult, db):
    client = db.query(Client).filter(Client.id == consult.client_id).first()
    return ConsultationResponse(
        id=consult.id,
        user_id=consult.user_id,
        client_id=consult.client_id,
        appointment_id=consult.appointment_id,
        consultation_notes=consult.consultation_notes,
        ai_summary=consult.ai_summary,
        created_at=consult.created_at,
        client_name=client.name if client else None,
    )


@router.get("", response_model=List[ConsultationResponse])
def list_consultations(
    client_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Consultation).filter(Consultation.user_id == current_user.id)
    if client_id:
        query = query.filter(Consultation.client_id == client_id)
    consultations = query.order_by(Consultation.created_at.desc()).all()
    return [_to_response(c, db) for c in consultations]


@router.post("", response_model=ConsultationResponse, status_code=201)
def create_consultation(
    req: ConsultationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = db.query(Client).filter(Client.id == req.client_id, Client.user_id == current_user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    consult = Consultation(user_id=current_user.id, **req.model_dump())
    db.add(consult)
    db.commit()
    db.refresh(consult)
    return _to_response(consult, db)


@router.get("/{consultation_id}", response_model=ConsultationResponse)
def get_consultation(
    consultation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    consult = db.query(Consultation).filter(
        Consultation.id == consultation_id, Consultation.user_id == current_user.id
    ).first()
    if not consult:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return _to_response(consult, db)


@router.put("/{consultation_id}", response_model=ConsultationResponse)
def update_consultation(
    consultation_id: int,
    req: ConsultationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    consult = db.query(Consultation).filter(
        Consultation.id == consultation_id, Consultation.user_id == current_user.id
    ).first()
    if not consult:
        raise HTTPException(status_code=404, detail="Consultation not found")

    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(consult, key, value)

    db.commit()
    db.refresh(consult)
    return _to_response(consult, db)


@router.delete("/{consultation_id}")
def delete_consultation(
    consultation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    consult = db.query(Consultation).filter(
        Consultation.id == consultation_id, Consultation.user_id == current_user.id
    ).first()
    if not consult:
        raise HTTPException(status_code=404, detail="Consultation not found")

    db.delete(consult)
    db.commit()
    return {"detail": "Consultation deleted"}
