from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.followup import FollowUp
from app.models.client import Client
from app.models.user import User
from app.schemas.followup import FollowUpCreate, FollowUpUpdate, FollowUpResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/followups", tags=["Follow-Ups"])


def _to_response(fu, db):
    client = db.query(Client).filter(Client.id == fu.client_id).first()
    return FollowUpResponse(
        id=fu.id,
        user_id=fu.user_id,
        client_id=fu.client_id,
        followup_date=fu.followup_date,
        followup_note=fu.followup_note,
        status=fu.status,
        created_at=fu.created_at,
        client_name=client.name if client else None,
    )


@router.get("", response_model=List[FollowUpResponse])
def list_followups(
    status: Optional[str] = Query(None),
    client_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(FollowUp).filter(FollowUp.user_id == current_user.id)
    if status:
        query = query.filter(FollowUp.status == status)
    if client_id:
        query = query.filter(FollowUp.client_id == client_id)
    followups = query.order_by(FollowUp.followup_date.asc()).all()
    return [_to_response(f, db) for f in followups]


@router.post("", response_model=FollowUpResponse, status_code=201)
def create_followup(
    req: FollowUpCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = db.query(Client).filter(Client.id == req.client_id, Client.user_id == current_user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    fu = FollowUp(user_id=current_user.id, **req.model_dump())
    db.add(fu)
    db.commit()
    db.refresh(fu)
    return _to_response(fu, db)


@router.put("/{followup_id}", response_model=FollowUpResponse)
def update_followup(
    followup_id: int,
    req: FollowUpUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    fu = db.query(FollowUp).filter(
        FollowUp.id == followup_id, FollowUp.user_id == current_user.id
    ).first()
    if not fu:
        raise HTTPException(status_code=404, detail="Follow-up not found")

    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(fu, key, value)

    db.commit()
    db.refresh(fu)
    return _to_response(fu, db)


@router.delete("/{followup_id}")
def delete_followup(
    followup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    fu = db.query(FollowUp).filter(
        FollowUp.id == followup_id, FollowUp.user_id == current_user.id
    ).first()
    if not fu:
        raise HTTPException(status_code=404, detail="Follow-up not found")

    db.delete(fu)
    db.commit()
    return {"detail": "Follow-up deleted"}
