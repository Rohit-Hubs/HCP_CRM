import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load the environmental variables from the parent directory
load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"), override=True)

class Settings(BaseSettings):
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./hcp_crm.db")

    class Config:
        env_file = "../../.env"

settings = Settings()
