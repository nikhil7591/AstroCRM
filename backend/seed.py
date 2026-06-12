"""Seed the database with demo data for AstroCRM."""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.client import Client
from app.models.appointment import Appointment
from app.models.consultation import Consultation
from app.models.followup import FollowUp
from app.core.security import hash_password

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Check if already seeded
existing = db.query(User).filter(User.email == "astrologer@demo.com").first()
if existing:
    print("Database already seeded. Skipping.")
    db.close()
    sys.exit(0)

# Create demo user
user = User(
    name="Pandit Sharma",
    email="astrologer@demo.com",
    password_hash=hash_password("password123"),
)
db.add(user)
db.commit()
db.refresh(user)
print(f"Created user: {user.email}")

# Create clients
clients_data = [
    {"name": "Rahul Verma", "phone": "9876543210", "email": "rahul@example.com", "dob": "1992-03-15", "birth_time": "06:30 AM", "birth_place": "Varanasi, UP", "notes": "Concerned about career growth. Saturn in 10th house."},
    {"name": "Priya Sharma", "phone": "9876543211", "email": "priya@example.com", "dob": "1988-07-22", "birth_time": "11:45 PM", "birth_place": "Jaipur, Rajasthan", "notes": "Marriage compatibility query. Venus-Mars conjunction."},
    {"name": "Amit Patel", "phone": "9876543212", "email": "amit@example.com", "dob": "1995-11-08", "birth_time": "02:15 PM", "birth_place": "Ahmedabad, Gujarat", "notes": "Business expansion timing. Jupiter Mahadasha running."},
    {"name": "Sunita Devi", "phone": "9876543213", "email": "sunita@example.com", "dob": "1985-01-30", "birth_time": "04:00 AM", "birth_place": "Lucknow, UP", "notes": "Health concerns related to Rahu in 6th house."},
    {"name": "Vikram Singh", "phone": "9876543214", "email": "vikram@example.com", "dob": "1990-09-12", "birth_time": "08:20 AM", "birth_place": "Delhi", "notes": "Property matters. Ketu in 4th house analysis needed."},
    {"name": "Anjali Mishra", "phone": "9876543215", "email": "anjali@example.com", "dob": "1993-05-05", "birth_time": "12:00 PM", "birth_place": "Patna, Bihar", "notes": "Education and abroad travel prospects. 9th house strong."},
    {"name": "Rajesh Kumar", "phone": "9876543216", "email": "rajesh@example.com", "dob": "1987-12-25", "birth_time": "09:30 PM", "birth_place": "Bhopal, MP", "notes": "Financial planning aligned with planetary transits."},
    {"name": "Meera Joshi", "phone": "9876543217", "email": "meera@example.com", "dob": "1991-06-18", "birth_time": "05:45 AM", "birth_place": "Pune, Maharashtra", "notes": "Relationship issues. 7th lord debilitated."},
    {"name": "Arjun Reddy", "phone": "9876543218", "email": "arjun@example.com", "dob": "1994-02-14", "birth_time": "10:10 AM", "birth_place": "Hyderabad, Telangana", "notes": "Career change guidance. Saturn transit in 6th house."},
    {"name": "Kavita Nair", "phone": "9876543219", "email": "kavita@example.com", "dob": "1989-08-03", "birth_time": "07:00 PM", "birth_place": "Kochi, Kerala", "notes": "Child birth timing. 5th house analysis with Jupiter aspect."},
]

clients = []
for cd in clients_data:
    c = Client(user_id=user.id, **cd)
    db.add(c)
    clients.append(c)

db.commit()
for c in clients:
    db.refresh(c)
print(f"Created {len(clients)} clients")

# Create appointments
appointments_data = [
    {"client": clients[0], "date": "2026-06-12", "time": "10:00 AM", "type": "Kundali Reading", "status": "Scheduled"},
    {"client": clients[1], "date": "2026-06-12", "time": "02:00 PM", "type": "Match Making", "status": "Scheduled"},
    {"client": clients[2], "date": "2026-06-13", "time": "11:00 AM", "type": "Vastu Consultation", "status": "Scheduled"},
    {"client": clients[3], "date": "2026-06-10", "time": "09:00 AM", "type": "Kundali Reading", "status": "Completed"},
    {"client": clients[4], "date": "2026-06-09", "time": "03:00 PM", "type": "Gemstone Recommendation", "status": "Completed"},
    {"client": clients[5], "date": "2026-06-08", "time": "04:00 PM", "type": "Kundali Reading", "status": "Completed"},
    {"client": clients[6], "date": "2026-06-14", "time": "10:30 AM", "type": "Vastu Consultation", "status": "Scheduled"},
    {"client": clients[7], "date": "2026-06-07", "time": "01:00 PM", "type": "Match Making", "status": "Cancelled"},
    {"client": clients[8], "date": "2026-06-15", "time": "11:30 AM", "type": "Kundali Reading", "status": "Scheduled"},
    {"client": clients[9], "date": "2026-06-06", "time": "05:00 PM", "type": "Gemstone Recommendation", "status": "Completed"},
]

appts = []
for ad in appointments_data:
    a = Appointment(
        user_id=user.id,
        client_id=ad["client"].id,
        appointment_date=ad["date"],
        appointment_time=ad["time"],
        consultation_type=ad["type"],
        status=ad["status"],
    )
    db.add(a)
    appts.append(a)

db.commit()
for a in appts:
    db.refresh(a)
print(f"Created {len(appts)} appointments")

# Create consultations
consultations_data = [
    {
        "client": clients[3],
        "appointment": appts[3],
        "notes": "Client Sunita Devi visited for health concerns. Rahu is placed in the 6th house causing recurring health issues. Recommended wearing Hessonite (Gomed) and performing Rahu Shanti Puja. Moon is debilitated — suggested Pearl wearing on Monday. Discussed dietary changes based on planetary influences.",
        "summary": "## Summary\n- Rahu in 6th house causing health issues\n- Recommended: Hessonite (Gomed) gemstone\n- Rahu Shanti Puja advised\n- Pearl for Moon debilitation\n- Dietary guidance provided",
    },
    {
        "client": clients[4],
        "appointment": appts[4],
        "notes": "Vikram Singh consulted about property disputes. Ketu in 4th house is causing instability in property matters. Mars aspects the 4th house from 10th — indicates eventual resolution. Suggested Cat's Eye gemstone for Ketu. Advised performing Ganesh Puja before any property transactions. Best time for property dealing after July 2026.",
        "summary": "## Summary\n- Ketu in 4th house — property instability\n- Mars aspect from 10th — eventual resolution expected\n- Recommended: Cat's Eye gemstone\n- Ganesh Puja before transactions\n- Best timing: After July 2026",
    },
    {
        "client": clients[5],
        "appointment": appts[5],
        "notes": "Anjali Mishra asked about higher education abroad. 9th house lord is strong and placed in the 3rd house showing travel. Jupiter aspects the 9th house — very favorable for abroad studies. Rahu in the 12th house also supports foreign travel. Suggested applying between August-October for best results. Wear Yellow Sapphire for Jupiter strength.",
        "summary": None,
    },
    {
        "client": clients[9],
        "appointment": appts[9],
        "notes": "Kavita Nair consulted for child birth timing. 5th house has Jupiter's aspect which is very favorable. Currently in Venus Mahadasha and Jupiter Antardasha — very auspicious period. Recommended performing Santana Gopala Puja. Best conception period indicated between September-December 2026. Suggested wearing Pukhraj (Yellow Sapphire).",
        "summary": None,
    },
]

for cd in consultations_data:
    con = Consultation(
        user_id=user.id,
        client_id=cd["client"].id,
        appointment_id=cd["appointment"].id,
        consultation_notes=cd["notes"],
        ai_summary=cd["summary"],
    )
    db.add(con)

db.commit()
print(f"Created {len(consultations_data)} consultations")

# Create follow-ups
followups_data = [
    {"client": clients[3], "date": "2026-06-20", "note": "Check if Sunita has started wearing Hessonite. Verify health improvement.", "status": "Pending"},
    {"client": clients[4], "date": "2026-07-05", "note": "Follow up on property matter after Mars transit. Remind about Ganesh Puja.", "status": "Pending"},
    {"client": clients[0], "date": "2026-06-25", "note": "Post-consultation follow-up for career guidance. Check Saturn transit effects.", "status": "Pending"},
    {"client": clients[1], "date": "2026-06-18", "note": "Send match compatibility report. Discuss Venus-Mars conjunction remedies.", "status": "Pending"},
    {"client": clients[9], "date": "2026-06-30", "note": "Verify if Kavita has performed Santana Gopala Puja. Track conception timeline.", "status": "Pending"},
    {"client": clients[5], "date": "2026-06-15", "note": "Remind Anjali about application timeline for abroad studies.", "status": "Completed"},
]

for fd in followups_data:
    fu = FollowUp(
        user_id=user.id,
        client_id=fd["client"].id,
        followup_date=fd["date"],
        followup_note=fd["note"],
        status=fd["status"],
    )
    db.add(fu)

db.commit()
print(f"Created {len(followups_data)} follow-ups")

db.close()
print("\nSeed complete!")
print("Login credentials: astrologer@demo.com / password123")
