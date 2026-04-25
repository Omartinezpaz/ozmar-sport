# backend/app/api/v1/users.py
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User as UserModel
from app.models.telegram import TelegramUser
from app.schemas.user import UserResponse, UserUpdate, TelegramLink
from app.core.security import get_current_user, get_password_hash
from app.services.subscription_service import SubscriptionService

from app.core.tier import QuotaManager, TIER_QUOTAS
from app.core.redis import get_redis_client

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Obtiene el perfil extendido del usuario.
    """
    plan = await SubscriptionService.get_user_plan(db, current_user.id)
    # Convertimos a dict para añadir el campo extra del plan
    user_data = UserResponse.from_orm(current_user).dict()
    user_data["current_plan"] = plan
    return user_data

@router.get("/quota/{feature}")
async def get_user_quota(
    feature: str,
    period: str = "daily",
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Obtiene el estado de la cuota para una funcionaliad específica.
    """
    redis = await get_redis_client()
    manager = QuotaManager(db, redis)
    allowed, info = await manager.check_quota(current_user, feature, period)
    return info

@router.get("/tier/features")
async def get_tier_features(
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Obtiene la lista de features disponibles para el tier del usuario.
    """
    redis = await get_redis_client()
    manager = QuotaManager(db, redis)
    features = manager.get_available_features(current_user)
    return {"tier": current_user.role, "features": features}

@router.put("/me", response_model=UserResponse)
async def update_my_profile(
    user_in: UserUpdate,
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Actualiza la información del perfil del usuario.
    """
    if user_in.email:
        # Verificar si el nuevo email ya está en uso
        email_check = await db.execute(select(UserModel).where(UserModel.email == user_in.email))
        if email_check.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Email ya en uso")
        current_user.email = user_in.email

    if user_in.password:
        current_user.password_hash = get_password_hash(user_in.password)
    
    if user_in.full_name:
        current_user.full_name = user_in.full_name

    await db.commit()
    await db.refresh(current_user)
    return current_user

@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def deactivate_my_account(
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> None:
    """
    Desactiva la cuenta del usuario (soft delete).
    """
    current_user.is_active = False
    await db.commit()
    return None

from app.core.redis import get_redis_client
import json

@router.post("/link-telegram")
async def link_telegram_account(
    data: TelegramLink,
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Vincula el ID de Telegram con el usuario autenticado usando un token de validación.
    """
    # 1. Recuperar info de Redis usando el token
    redis = await get_redis_client()
    cached_data = await redis.get(f"tg_link:{data.token}")
    
    if not cached_data:
        raise HTTPException(status_code=400, detail="Token de vinculación inválido o expirado")
        
    tg_info = json.loads(cached_data)
    telegram_id = tg_info["telegram_id"]
    tg_username = tg_info["username"]

    # 2. Verificar si el telegram_id ya está vinculado a OTRO usuario
    stmt = select(TelegramUser).where(TelegramUser.telegram_id == telegram_id)
    res = await db.execute(stmt)
    existing = res.scalar_one_or_none()
    
    if existing:
        if existing.user_id == current_user.id:
            return {"message": "Cuenta ya vinculada anteriormente"}
        raise HTTPException(status_code=400, detail="Este ID de Telegram ya está vinculado a otra cuenta")

    # 3. Vincular o actualizar
    stmt_user = select(TelegramUser).where(TelegramUser.user_id == current_user.id)
    res_user = await db.execute(stmt_user)
    user_link = res_user.scalar_one_or_none()
    
    if user_link:
        user_link.telegram_id = telegram_id
        user_link.username = tg_username
    else:
        new_link = TelegramUser(
            telegram_id=telegram_id,
            user_id=current_user.id,
            username=tg_username
        )
        db.add(new_link)
    
    # 4. Limpiar token de Redis y persistir DB
    await redis.delete(f"tg_link:{data.token}")
    await db.commit()
    
    return {"message": "Cuenta de Telegram vinculada exitosamente", "telegram_id": telegram_id}
from app.models.payment import UserSubscription, SubscriptionStatus

@router.get("/telegram/{telegram_id}/status")
async def get_telegram_user_status(
    telegram_id: int,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Verifica el estado de suscripción de un usuario basado en su ID de Telegram.
    Usado internamente por el Bot.
    """
    stmt = (
        select(UserModel)
        .join(TelegramUser, TelegramUser.user_id == UserModel.id)
        .where(TelegramUser.telegram_id == telegram_id)
    )
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()
    
    if not user:
        return {"is_pro": False, "plan": "free", "linked": False}
        
    plan = await SubscriptionService.get_user_plan(db, user.id)
    return {
        "is_pro": plan != "free",
        "plan": plan,
        "linked": True,
        "username": user.username
    }

@router.get("/billing-portal")
async def get_billing_portal(
    current_user: UserModel = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Genera una URL para el Portal de Facturación de Stripe.
    """
    sub = await SubscriptionService.get_subscription_details(db, current_user.id)
    
    if not sub or not sub.stripe_customer_id:
        raise HTTPException(
            status_code=400, 
            detail="No tienes una suscripción activa o perfil de cliente en Stripe."
        )
    
    portal_url = await SubscriptionService.create_customer_portal_session(sub.stripe_customer_id)
    return {"url": portal_url}
