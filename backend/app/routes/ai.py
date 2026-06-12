from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.client import Client
from app.models.consultation import Consultation
from app.core.security import get_current_user
from app.services.ai_service import (
    summarize_consultation,
    generate_client_brief,
    suggest_followup,
    extract_insights,
    generate_kundali_insights,
)

router = APIRouter(prefix="/ai", tags=["AI"])


class SummarizeRequest(BaseModel):
    consultation_id: Optional[int] = None
    notes: Optional[str] = None


class ClientBriefRequest(BaseModel):
    client_id: int


class FollowUpSuggestRequest(BaseModel):
    consultation_id: Optional[int] = None
    notes: Optional[str] = None
    client_name: Optional[str] = "Client"


class InsightsRequest(BaseModel):
    pass  # Uses all consultation notes


@router.post("/summarize-consultation")
def ai_summarize(
    req: SummarizeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notes = req.notes
    if req.consultation_id:
        consult = db.query(Consultation).filter(
            Consultation.id == req.consultation_id,
            Consultation.user_id == current_user.id,
        ).first()
        if not consult:
            raise HTTPException(status_code=404, detail="Consultation not found")
        notes = consult.consultation_notes

    if not notes:
        raise HTTPException(status_code=400, detail="No notes provided")

    summary = summarize_consultation(notes)

    # Save summary to consultation if consultation_id provided
    if req.consultation_id:
        consult.ai_summary = summary
        db.commit()

    return {"summary": summary}


@router.post("/generate-client-brief")
def ai_client_brief(
    req: ClientBriefRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = db.query(Client).filter(
        Client.id == req.client_id,
        Client.user_id == current_user.id,
    ).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    client_info = {
        "name": client.name,
        "dob": client.dob,
        "birth_time": client.birth_time,
        "birth_place": client.birth_place,
        "notes": client.notes,
    }
    brief = generate_client_brief(client_info)
    return {"brief": brief}


@router.post("/suggest-followup")
def ai_suggest_followup(
    req: FollowUpSuggestRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notes = req.notes
    client_name = req.client_name

    if req.consultation_id:
        consult = db.query(Consultation).filter(
            Consultation.id == req.consultation_id,
            Consultation.user_id == current_user.id,
        ).first()
        if not consult:
            raise HTTPException(status_code=404, detail="Consultation not found")
        notes = consult.consultation_notes
        client = db.query(Client).filter(Client.id == consult.client_id).first()
        if client:
            client_name = client.name

    if not notes:
        raise HTTPException(status_code=400, detail="No notes provided")

    suggestion = suggest_followup(notes, client_name)
    return {"suggestion": suggestion}


@router.post("/extract-insights")
def ai_extract_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    consultations = db.query(Consultation).filter(
        Consultation.user_id == current_user.id,
    ).order_by(Consultation.created_at.desc()).limit(20).all()

    if not consultations:
        return {"insights": "No consultation data available yet. Start adding consultations to generate insights."}

    all_notes = "\n---\n".join(
        [f"Client consultation: {c.consultation_notes}" for c in consultations if c.consultation_notes]
    )

    if not all_notes:
        return {"insights": "No consultation notes found. Add detailed notes to your consultations for AI insights."}

    insights = extract_insights(all_notes)
    return {"insights": insights}


@router.post("/kundali-insights")
def ai_kundali_insights(
    req: ClientBriefRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    client = db.query(Client).filter(
        Client.id == req.client_id,
        Client.user_id == current_user.id,
    ).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    client_info = {
        "name": client.name,
        "dob": client.dob,
        "birth_time": client.birth_time,
        "birth_place": client.birth_place,
    }
    insights = generate_kundali_insights(client_info)
    return {"insights": insights}
