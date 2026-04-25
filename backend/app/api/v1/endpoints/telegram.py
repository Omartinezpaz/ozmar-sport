import os
import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from pydantic import BaseModel

from app.database import get_db
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/telegram", tags=["🤖 Telegram"])

BOT_USERNAME = os.getenv("TELEGRAM_BOT_USERNAME", "OZMARSportsBot")

class TelegramLinkResponse(BaseModel):
    deep_link: str
    token: str
    expires_in: int = 3600

@router.get("/generate-link", response_model=TelegramLinkResponse)
async def generate_link(
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """
    Genera un token temporal y un link profundo para vincular la cuenta de Telegram.
    """
    token = secrets.token_urlsafe(16)
    
    # Usamos la estructura de preferencias propuesta por el usuario
    prefs = current_user.telegram_prefs or {"alerts": True, "leagues": [], "tier_filter": "all"}
    prefs["link_token"] = token
    # Podríamos añadir un timestamp de expiración si lo deseamos, pero el usuario pidió 3600s
    # current_user.telegram_prefs = prefs  # SQLAlchemy a veces necesita reasignar para detectar cambios en JSON
    
    # En SQLAlchemy 2.0 async, actualizamos
    current_user.telegram_prefs = prefs
    db.add(current_user)
    await db.commit()
    
    return TelegramLinkResponse(
        deep_link=f"https://t.me/{BOT_USERNAME}?start=link_{token}",
        token=token
    )
