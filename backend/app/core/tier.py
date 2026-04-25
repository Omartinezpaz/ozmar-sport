# backend/app/core/tier.py
from functools import wraps
from fastapi import HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.user import User, UserTierUsage
from datetime import datetime, timezone, timedelta
import json, logging

logger = logging.getLogger(__name__)

# Configuración de quotas por tier
TIER_QUOTAS = {
    'free': {
        'picks_per_day': 1,
        'explanations_per_day': 0,
        'quinielas_per_week': 1,
        'leaderboard_visibility': 'public_only',
        'features': ['basic_stats', 'public_leaderboard']
    },
    'pro': {
        'picks_per_day': 10,
        'explanations_per_day': 10,
        'quinielas_per_week': 5,
        'leaderboard_visibility': 'all',
        'features': ['basic_stats', 'advanced_stats', 'xg_data', 'all_leaderboards', 'push_notifications']
    },
    'elite': {
        'picks_per_day': -1,  # -1 = ilimitado
        'explanations_per_day': -1,
        'quinielas_per_week': -1,
        'leaderboard_visibility': 'all',
        'features': ['basic_stats', 'advanced_stats', 'xg_data', 'all_leaderboards', 
                    'push_notifications', 'export_csv', 'api_access', 'priority_support']
    }
}

class TierAccessError(HTTPException):
    """Excepción personalizada para errores de acceso por tier"""
    def __init__(self, feature: str, required_tier: str, current_tier: str):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "error": "tier_restricted",
                "feature": feature,
                "required_tier": required_tier,
                "current_tier": current_tier,
                "message": f"Esta función requiere suscripción {required_tier.upper()}. Tu plan actual: {current_tier.upper()}"
            }
        )

def require_tier(required_tiers: list[str]):
    """Decorator para proteger endpoints por nivel de suscripción"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, request: Request = None, current_user: User = None, db: AsyncSession = None, **kwargs):
            if not current_user:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
            
            if current_user.role not in required_tiers:
                # Log para análisis de conversión
                logger.info(f"🔒 Access denied: user={current_user.id} tier={current_user.role} required={required_tiers} endpoint={request.url.path if request else 'unknown'}")
                raise TierAccessError(
                    feature=request.url.path if request else "unknown",
                    required_tier=required_tiers[-1],  # El más alto de los requeridos
                    current_tier=current_user.role
                )
            
            return await func(*args, current_user=current_user, db=db, **kwargs)
        return wrapper
    return decorator

class QuotaManager:
    """Gestión de límites de uso por usuario y feature (Async version)"""
    
    def __init__(self, db: AsyncSession, redis_client=None):
        self.db = db
        self.redis = redis_client
    
    def _get_reset_time(self, period: str) -> datetime:
        """Calcula cuándo se resetea la quota según período"""
        now = datetime.now(timezone.utc)
        if period == 'daily':
            return now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
        elif period == 'weekly':
            # Reset los lunes a las 00:00
            days_until_monday = (7 - now.weekday()) % 7
            return now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=days_until_monday)
        return now + timedelta(days=365)  # Fallback
    
    async def check_quota(self, user: User, feature: str, period: str = 'daily') -> tuple[bool, dict]:
        """
        Verifica si el usuario puede usar una feature según su quota.
        """
        tier_config = TIER_QUOTAS.get(user.role, TIER_QUOTAS['free'])
        limit = tier_config.get(f'{feature}_per_{period}', 0)
        
        if limit == -1:
            return True, {"remaining": -1, "unlimited": True}
        
        reset_at = self._get_reset_time(period)
        cache_key = f"quota:{user.id}:{feature}:{period}:{reset_at.timestamp()}"
        
        usage = 0
        if self.redis:
            cached = await self.redis.get(cache_key)
            if cached:
                usage = int(cached)
                return (limit - usage) > 0, {
                    "used": usage,
                    "limit": limit,
                    "remaining": limit - usage,
                    "reset_at": reset_at.isoformat(),
                    "period": period
                }

        stmt = select(UserTierUsage).where(
            UserTierUsage.user_id == user.id,
            UserTierUsage.feature == feature,
            UserTierUsage.period == period,
            UserTierUsage.reset_at == reset_at
        )
        result = await self.db.execute(stmt)
        usage_record = result.scalar_one_or_none()
        usage = usage_record.count if usage_record else 0
        
        if self.redis:
            await self.redis.setex(cache_key, 3600, str(usage))
        
        remaining = limit - usage
        allowed = remaining > 0
        
        return allowed, {
            "used": usage,
            "limit": limit,
            "remaining": remaining,
            "reset_at": reset_at.isoformat(),
            "period": period
        }
    
    async def increment_usage(self, user: User, feature: str, period: str = 'daily', count: int = 1) -> bool:
        """Registra el uso de una feature (Async version)"""
        reset_at = self._get_reset_time(period)
        
        # Primero intentar buscar el registro
        stmt = select(UserTierUsage).where(
            UserTierUsage.user_id == user.id,
            UserTierUsage.feature == feature,
            UserTierUsage.period == period,
            UserTierUsage.reset_at == reset_at
        )
        result = await self.db.execute(stmt)
        usage_record = result.scalar_one_or_none()

        if usage_record:
            usage_record.count += count
        else:
            new_usage = UserTierUsage(
                user_id=user.id,
                feature=feature,
                period=period,
                reset_at=reset_at,
                count=count
            )
            self.db.add(new_usage)
            
        await self.db.commit()
        
        if self.redis:
            cache_key = f"quota:{user.id}:{feature}:{period}:{reset_at.timestamp()}"
            await self.redis.delete(cache_key)
        
        return True
    
    def get_available_features(self, user: User) -> list[str]:
        return TIER_QUOTAS.get(user.role, TIER_QUOTAS['free']).get('features', [])
