from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.models.notification import UserNotificationPref, PushSubscription
from app.models.country import Country
from app.models.competition import Competition
from app.schemas.responses import ApiResponse
from app.api.v1.auth import get_current_user
from app.schemas.notification import UserNotificationPrefSchema
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter()

class NotificationPrefsUpdate(BaseModel):
    telegram_enabled: Optional[bool] = None
    push_web_enabled: Optional[bool] = None
    email_enabled: Optional[bool] = None
    pick_alerts: Optional[bool] = None
    quiniela_reminders: Optional[bool] = None

class TelegramPrefsUpdate(BaseModel):
    countries: Optional[List[str]] = None
    cups: Optional[List[str]] = None
    min_efficiency: Optional[int] = None
    alerts: Optional[bool] = None

class PushSubscriptionCreate(BaseModel):
    platform: str
    endpoint: str
    p256dh: Optional[str] = None
    auth: Optional[str] = None

@router.get("/prefs", response_model=ApiResponse[UserNotificationPrefSchema])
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

@router.patch("/prefs", response_model=ApiResponse[UserNotificationPrefSchema])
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

@router.get("/telegram-prefs/{telegram_id}", response_model=ApiResponse)
async def get_telegram_prefs(
    telegram_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Obtiene preferencias de Telegram por telegram_id (usado por el bot)."""
    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no vinculado")
    return ApiResponse(data=user.telegram_prefs)

@router.patch("/telegram-prefs/{telegram_id}", response_model=ApiResponse)
async def update_telegram_prefs(
    telegram_id: int,
    update: TelegramPrefsUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Actualiza preferencias de Telegram por telegram_id (usado por el bot)."""
    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no vinculado")
    
    prefs = (user.telegram_prefs or {}).copy()
    for field, value in update.dict(exclude_unset=True).items():
        prefs[field] = value
        
    user.telegram_prefs = prefs
    db.add(user)
    await db.commit()
    return ApiResponse(data=user.telegram_prefs)

@router.get("/catalog", response_model=ApiResponse)
async def get_notification_catalog(db: AsyncSession = Depends(get_db)):
    """Obtiene catálogo de países (para ligas) y copas disponibles."""
    # Países que tienen ligas activas
    countries_query = select(Country.name).join(Competition).where(
        Competition.type == 'league', 
        Competition.is_active == True
    ).distinct()
    countries_res = await db.execute(countries_query)
    countries = [r[0] for r in countries_res.fetchall()]
    
    # Copas activas
    cups_query = select(Competition.name).where(
        Competition.type == 'cup', 
        Competition.is_active == True
    ).distinct()
    cups_res = await db.execute(cups_query)
    cups = [r[0] for r in cups_res.fetchall()]
    
    return ApiResponse(data={
        "countries": sorted(countries), 
        "cups": sorted(cups)
    })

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
    from app.config import settings
    token = secrets.token_hex(8)
    
    # Guardar token en telegram_prefs (JSON) del usuario
    new_prefs = (current_user.telegram_prefs or {}).copy()
    new_prefs["link_token"] = token
    current_user.telegram_prefs = new_prefs
    
    db.add(current_user)
    await db.commit()
    
    return ApiResponse(data={"token": token, "bot_username": settings.TELEGRAM_BOT_USERNAME})
