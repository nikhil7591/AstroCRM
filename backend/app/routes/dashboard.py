from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date
from app.database import get_db
from app.models.user import User
from app.models.client import Client
from app.models.appointment import Appointment
from app.models.consultation import Consultation
from app.models.followup import FollowUp
from app.core.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_clients = db.query(Client).filter(Client.user_id == current_user.id).count()
    total_appointments = db.query(Appointment).filter(Appointment.user_id == current_user.id).count()
    upcoming_appointments = db.query(Appointment).filter(
        Appointment.user_id == current_user.id,
        Appointment.status == "Scheduled",
    ).count()
    completed_consultations = db.query(Consultation).filter(
        Consultation.user_id == current_user.id
    ).count()
    pending_followups = db.query(FollowUp).filter(
        FollowUp.user_id == current_user.id,
        FollowUp.status == "Pending",
    ).count()

    return {
        "total_clients": total_clients,
        "total_appointments": total_appointments,
        "upcoming_appointments": upcoming_appointments,
        "completed_consultations": completed_consultations,
        "pending_followups": pending_followups,
    }


@router.get("/recent-activity")
def get_recent_activity(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    recent_clients = (
        db.query(Client)
        .filter(Client.user_id == current_user.id)
        .order_by(Client.created_at.desc())
        .limit(5)
        .all()
    )
    recent_appointments = (
        db.query(Appointment)
        .filter(Appointment.user_id == current_user.id)
        .order_by(Appointment.created_at.desc())
        .limit(5)
        .all()
    )
    recent_consultations = (
        db.query(Consultation)
        .filter(Consultation.user_id == current_user.id)
        .order_by(Consultation.created_at.desc())
        .limit(5)
        .all()
    )

    activity = []
    for c in recent_clients:
        client_name = c.name
        activity.append({
            "type": "client",
            "message": f"New client added: {client_name}",
            "date": str(c.created_at) if c.created_at else "",
        })
    for a in recent_appointments:
        client = db.query(Client).filter(Client.id == a.client_id).first()
        client_name = client.name if client else "Unknown"
        activity.append({
            "type": "appointment",
            "message": f"Appointment with {client_name} — {a.consultation_type}",
            "date": a.appointment_date,
        })
    for con in recent_consultations:
        client = db.query(Client).filter(Client.id == con.client_id).first()
        client_name = client.name if client else "Unknown"
        activity.append({
            "type": "consultation",
            "message": f"Consultation recorded for {client_name}",
            "date": str(con.created_at) if con.created_at else "",
        })

    # Sort by date descending
    activity.sort(key=lambda x: x["date"], reverse=True)
    return activity[:10]


@router.get("/chart-data")
def get_chart_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Appointments by status
    statuses = ["Scheduled", "Completed", "Cancelled"]
    status_counts = {}
    for s in statuses:
        count = db.query(Appointment).filter(
            Appointment.user_id == current_user.id,
            Appointment.status == s,
        ).count()
        status_counts[s] = count

    # Consultation types breakdown
    types = db.query(
        Appointment.consultation_type, func.count(Appointment.id)
    ).filter(
        Appointment.user_id == current_user.id
    ).group_by(Appointment.consultation_type).all()

    type_data = [{"name": t[0], "value": t[1]} for t in types]

    return {
        "appointment_status": status_counts,
        "consultation_types": type_data,
    }
