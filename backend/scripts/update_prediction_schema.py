import asyncio
from sqlalchemy import text
from app.database import engine

async def update_prediction_schema():
    print("[OZMAR] Actualizando esquema de predicciones para nuevos mercados...")
    async with engine.begin() as conn:
        # Añadir columnas si no existen
        await conn.execute(text("ALTER TABLE predictions ADD COLUMN IF NOT EXISTS over_25_prob FLOAT DEFAULT 0.0"))
        await conn.execute(text("ALTER TABLE predictions ADD COLUMN IF NOT EXISTS btts_prob FLOAT DEFAULT 0.0"))
        print("[OZMAR] Columnas over_25_prob y btts_prob añadidas correctamente.")

if __name__ == "__main__":
    asyncio.run(update_prediction_schema())
