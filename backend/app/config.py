# backend/app/config.py
"""
Configuración centralizada del proyecto usando Pydantic Settings.
"""
# pyrefly: ignore [missing-import]
from pydantic_settings import BaseSettings, SettingsConfigDict
# pyrefly: ignore [missing-import]
from pydantic import field_validator
from typing import List, Union, Optional
import os

class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "OZMAR-SPORT-DEPORTES"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    APP_ENV: str = "development"
    SECRET_KEY: str = "dev_secret_key_change_me_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8
    
    # CORS
    CORS_ORIGINS: Union[List[str], str] = ["http://localhost:3000", "http://localhost:8000", "http://frontend:3000"]

    # SEO Settings
    SITE_DOMAIN: str = "ozmar.sport"
    SITE_NAME: str = "Ozmar Sport"
    SEO_CACHE_TTL: int = 3600  # 1 hora
    SEO_PING_ENABLED: bool = True  # Cambiar a True en producción

    @field_validator("CORS_ORIGINS")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> Union[List[str], str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError(v)
    
    # PostgreSQL
    POSTGRES_USER: str = "ozmar"
    POSTGRES_PASSWORD: str = "change_me_in_prod"
    POSTGRES_SERVER: str = "postgres"
    POSTGRES_PORT: str = "5432"
    POSTGRES_DB: str = "ozmar_sport"
    DATABASE_URL: str = ""

    # Redis
    REDIS_URL: str = "redis://redis:6379/0"

    # Datos Deportivos
    LIVESCORE_API_KEY: str = ""
    LIVESCORE_API_SECRET: str = ""
    LIVESCORE_API_BASE_URL: str = "https://livescore-api.com/api-client"
    LIVESCORE_API_HOST: str = "live-score-api.com"
    API_FOOTBALL_KEY: str = ""
    
    # AI Engine (Ollama)
    OLLAMA_HOST: str = "http://host.docker.internal:11434"
    AI_MODEL: str = "llama3.2:1b"
    OLLAMA_TIMEOUT: int = 120
    OLLAMA_MAX_TOKENS: int = 500
    
    # Narrative Generation
    NARRATIVE_CACHE_TTL: int = 900  # 15 minutos
    NARRATIVE_LANGUAGE: str = "es"
    NARRATIVE_STYLE: str = "analytical"  # analytical, conversational, concise

    # Telegram
    TELEGRAM_BOT_TOKEN: str = ""
    TELEGRAM_BOT_USERNAME: str = "ozmar_sports_bot"
    ADMIN_IDS: Optional[str] = None
    
    # Stripe (Suscripciones)
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    STRIPE_PRICE_PRO: str = ""
    STRIPE_PRICE_ELITE: str = ""
    STRIPE_API_VERSION: str = "2023-10-16"
    
    # Resend (Emails)
    RESEND_API_KEY: str = "re_placeholder"
    FROM_EMAIL: str = "onboarding@ozmarsports.com"
    
    # URLs Externas
    FRONTEND_URL: str = "http://localhost:3000"
    API_URL: str = "http://localhost:8000/api/v1"

    # ML & XGBoost Settings
    ML_MODEL_STORAGE_PATH: str = "./app/ml/models/"
    ML_TRAINING_DATA_DAYS: int = 365
    ML_VALIDATION_SPLIT: float = 0.2
    
    XGB_MAX_DEPTH: int = 6
    XGB_LEARNING_RATE: float = 0.05
    XGB_N_ESTIMATORS: int = 200
    XGB_SUBSAMPLE: float = 0.8
    XGB_COLSAMPLE_BYTREE: float = 0.8

    # Feature Engineering
    POISSON_LOOKBACK_GAMES: int = 20
    MOMENTUM_WEIGHT_DECAY: float = 0.95

    model_config = SettingsConfigDict(
        env_file=".env", 
        case_sensitive=True,
        extra="ignore"
    )

    def __init__(self, **values):
        super().__init__(**values)
        if not self.DATABASE_URL:
            self.DATABASE_URL = f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

settings = Settings()
