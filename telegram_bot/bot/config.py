"""Configuración del Bot de Telegram"""
import os
from pydantic_settings import BaseSettings

class BotConfig(BaseSettings):
    TELEGRAM_BOT_TOKEN: str = ""
    API_BASE_URL: str = "http://backend:8000/api"
    FRONTEND_URL: str = "http://localhost:3000"
    TELEGRAM_WEBHOOK_URL: str = ""
    REDIS_URL: str = "redis://redis:6379/1"
    BOT_DEBUG: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True

bot_config = BotConfig()
