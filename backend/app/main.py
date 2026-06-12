from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_cors_origins
from app.database import engine, Base
from app.config import get_settings
from app.routes import auth, clients, appointments, consultations, followups, dashboard, ai

settings = get_settings()


def create_tables_if_configured() -> None:
    if settings.AUTO_CREATE_TABLES or settings.DATABASE_URL.startswith("sqlite"):
        Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AstroCRM",
    description="AI-Powered CRM for Astrologers",
    version="1.0.0",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    create_tables_if_configured()

# Include routers
app.include_router(auth.router)
app.include_router(clients.router)
app.include_router(appointments.router)
app.include_router(consultations.router)
app.include_router(followups.router)
app.include_router(dashboard.router)
app.include_router(ai.router)


@app.get("/health")
def health_check():
    return {"status": "healthy", "app": "AstroCRM"}
