import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environmental variables from .env file
load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"), override=True)

from .database import engine, Base
from .routers import interaction

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-First HCP Interaction CRM API",
    description="Backend API for interacting with the LangGraph-based HCP logging assistant.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development, allow all. In production, restrict.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(interaction.router)

@app.get("/api/db-debug")
def db_debug():
    from .config import settings
    return {"database_url": settings.DATABASE_URL}

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "AI-First HCP CRM Backend API is running.",
        "docs_url": "/docs"
    }
