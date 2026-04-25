from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.notification import UserNotificationPref, PushSubscription
from app.schemas.responses import ApiResponse
from app.api.v1.auth import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class NotificationPrefsUpdate(BaseModel):
    telegram_enabled: Optional[bool] = None
    push_web_enabled: Optional[bool] = None
    email_enabled: Optional[bool] = None
    pick_alerts: Optional[bool] = None
    quiniela_reminders: Optional[bool] = None

class PushSubscriptionCreate(BaseModel):
    platform: str
    endpoint: str
    p256dh: Optional[str] = None
    auth: Optional[str] = None

@router.get("/prefs", response_model=ApiResponse)
async def get_notification_prefs(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Obtiene las preferencias de notificación del usuario."""
    result = await db.execute(
        select(UserNotificationPref).where(UserNotificationPref.user_id == current_user.id)
    )
    prefs = result.scalar_one_or_none()
    
    if not prefs:
        # Crear default si no existen
        prefs = UserNotificationPref(user_id=current_user.id)
        db.add(prefs)
        await db.commit()
        await db.refresh(prefs)
        
    return ApiResponse(data=prefs)

@router.patch("/prefs", response_model=ApiResponse)
async def update_notification_prefs(
    update: NotificationPrefsUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Actualiza las preferencias de notificación."""
    result = await db.execute(
        select(UserNotificationPref).where(UserNotificationPref.user_id == current_user.id)
    )
    prefs = result.scalar_one_or_none()
    
    if not prefs:
        prefs = UserNotificationPref(user_id=current_user.id)
        db.add(prefs)
    
    # Update fields
    for field, value in update.dict(exclude_unset=True).items():
        setattr(prefs, field, value)
        
    await db.commit()
    await db.refresh(prefs)
    return ApiResponse(data=prefs)

@router.post("/subscribe", response_model=ApiResponse)
async def subscribe_push(
    sub: PushSubscriptionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Registra una suscripción de Push Web/Mobile."""
    # Evitar duplicados por endpoint
    existing = await db.execute(
        select(PushSubscription).where(
            PushSubscription.endpoint == sub.endpoint,
            PushSubscription.user_id == current_user.id
        )
    )
    if existing.scalar_one_or_none():
        return ApiResponse(message="Suscripción ya registrada")

    new_sub = PushSubscription(
        user_id=current_user.id,
        platform=sub.platform,
        endpoint=sub.endpoint,
        p256dh=sub.p256dh,
        auth=sub.auth
    )
    db.add(new_sub)
    await db.commit()
    return ApiResponse(message="Suscripción exitosa")

@router.get("/telegram/link-token", response_model=ApiResponse)
async def get_telegram_link_token(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Genera un token temporal para vincular Telegram."""
    import secrets
    token = secrets.token_hex(8)
    
    # Guardar token en telegram_prefs (JSON) del usuario
    new_prefs = (current_user.telegram_prefs or {}).copy()
    new_prefs["link_token"] = token
    current_user.telegram_prefs = new_prefs
    
    db.add(current_user)
    await db.commit()
    
    return ApiResponse(data={"token": token, "bot_username": "OzmarSportsBot"})
