"""Configuración del Motor de IA"""
import os
from pydantic_settings import BaseSettings

class AIConfig(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql+asyncpg://ozmar:password@postgres:5432/ozmar_sport")
    OLLAMA_HOST: str = os.getenv("OLLAMA_HOST", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "mistral:7b")
    MODEL_DIR: str = os.getenv("AI_MODEL_DIR", "./models")
    DEBUG: bool = os.getenv("AI_DEBUG", "False").lower() == "true"

    class Config:
        env_file = ".env"
        case_sensitive = True

ai_config = AIConfig()
