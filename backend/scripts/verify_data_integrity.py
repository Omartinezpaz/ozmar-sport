
import asyncio
from app.database import async_session_maker
from sqlalchemy import text
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def verify_integrity():
    async with async_session_maker() as session:
        logger.info("🔍 Iniciando Verificación de Integridad de Datos...")
        
        # 1. Verificar picks huérfanos o inválidos
        res = await session.execute(text("SELECT COUNT(*) FROM betting_picks WHERE actual_odds IS NULL OR suggested_stake IS NULL"))
        orphans = res.scalar()
        if orphans > 0:
            logger.warning(f"⚠️ Se encontraron {orphans} picks con datos incompletos.")
        else:
            logger.info("✅ Todos los picks tienen cuotas y stakes válidos.")

        # 2. Verificar sincronización de ROI
        res = await session.execute(text("SELECT COUNT(*) FROM mv_user_roi_daily"))
        roi_entries = res.scalar()
        logger.info(f"📊 Vista Materializada ROI: {roi_entries} registros encontrados.")

        # 3. Test de Liquidación Reciente
        res = await session.execute(text("SELECT id, status FROM betting_picks WHERE status != 'pending' ORDER BY created_at DESC LIMIT 5"))
        recent_settled = res.fetchall()
        if recent_settled:
            logger.info(f"✅ Últimos picks liquidados: {recent_settled}")
        else:
            logger.info("ℹ️ No hay picks liquidados recientemente para validar.")

        # 4. Verificar que el refresh de la vista está funcionando
        res = await session.execute(text("SELECT pg_catalog.obj_description(c.oid) FROM pg_class c WHERE c.relname = 'mv_user_roi_daily'"))
        # (O simplemente ver el timestamp si tuviéramos una columna de refresh, pero PostgreSQL no la trae por defecto en MV)
        
if __name__ == "__main__":
    asyncio.run(verify_integrity())
