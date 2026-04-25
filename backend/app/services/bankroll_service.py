from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.bankroll import UserBankrollSettings
import logging

logger = logging.getLogger(__name__)

class BankrollService:
    @classmethod
    async def get_or_create_settings(cls, db: AsyncSession, user_id: int) -> UserBankrollSettings:
        """Obtiene las preferencias de bankroll del usuario o crea unas por defecto."""
        result = await db.execute(select(UserBankrollSettings).where(UserBankrollSettings.user_id == user_id))
        settings = result.scalar_one_or_none()
        
        if not settings:
            settings = UserBankrollSettings(
                user_id=user_id,
                total_bankroll=100.0, # 100 unidades por defecto
                k_strategy="moderate_50",
                max_stake_pct=5.0
            )
            db.add(settings)
            await db.commit()
            await db.refresh(settings)
            
        return settings

    @classmethod
    async def update_settings(cls, db: AsyncSession, user_id: int, **kwargs) -> UserBankrollSettings:
        """Actualiza la configuración del bankroll."""
        settings = await cls.get_or_create_settings(db, user_id)
        for key, value in kwargs.items():
            if hasattr(settings, key):
                setattr(settings, key, value)
        
        await db.commit()
        await db.refresh(settings)
        return settings

    @classmethod
    async def update_on_settlement(cls, user_id: int, pnl: float, db: AsyncSession):
        """Aplica el resultado neto de un pick al bankroll total."""
        settings = await cls.get_or_create_settings(db, user_id)
        settings.total_bankroll += pnl
        # No hacemos commit aquí para permitir que la transacción se maneje externamente si es necesario
        # Pero para este caso el service suele ser el que cierra la unidad de trabajo
        await db.flush()
        logger.info(f"Bankroll updated for user {user_id}: {pnl} units. New total: {settings.total_bankroll}")
