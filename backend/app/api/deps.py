from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone

from app.database import get_db
from app.models.user import User
from app.models.payment import UserSubscription, SubscriptionStatus
from app.core.security import get_current_user

async def require_active_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Middleware/Dependencia que verifica si el usuario tiene una suscripción activa.
    Lanza un HTTP 402 (Payment Required) si no la tiene.
    """
    stmt = (
        select(UserSubscription)
        .where(UserSubscription.user_id == current_user.id)
        .where(UserSubscription.status == SubscriptionStatus.ACTIVE)
    )
    result = await db.execute(stmt)
    subscription = result.scalar_one_or_none()
    
    # Si no hay suscripción o ya expiró (período de Stripe)
    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Se requiere una suscripción Pro o Expert activa para acceder a esta función."
        )
        
    if subscription.current_period_end and subscription.current_period_end < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Tu suscripción ha expirado. Renueva en el panel de pagos o usa /subscribe en Telegram."
        )

    return current_user

async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Verifica si el usuario es administrador."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos suficientes para realizar esta acción."
        )
    return current_user
from app.core.redis import get_redis_client

def check_rate_limit(endpoint: str, limit: int = 3):
    """
    Crea una dependencia que limita los usos de un endpoint por día para usuarios Free.
    Los usuarios PRO eluden este límite.
    """
    async def rate_limiter(
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)
    ):
        # 1. Bypass para PRO/Expert
        stmt = select(UserSubscription).where(
            UserSubscription.user_id == current_user.id,
            UserSubscription.status == SubscriptionStatus.ACTIVE
        )
        res = await db.execute(stmt)
        if res.scalar_one_or_none():
            return current_user

        # 2. Control por Redis para usuarios Free
        redis = await get_redis_client()
        # Generar clave única: rl:matches:123
        now = datetime.now(timezone.utc)
        key = f"rl:{endpoint}:{current_user.id}:{now.strftime('%Y%m%d')}"
        
        count = await redis.incr(key)
        if count == 1:
            await redis.expire(key, 86400) # Expira en 24h
            
        if count > limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Has alcanzado tu límite diario de {limit} consultas para {endpoint}. Mejora a PRO para tener acceso ilimitado."
            )
        
        return current_user
    
    return rate_limiter
