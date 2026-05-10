# backend/app/scripts/seed_ai_analysis.py
import asyncio
import sys
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

# Añadir el path raíz para importar app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import get_db, SessionLocal
from app.models.prediction import Prediction
from app.services.ai_narrative import get_or_generate_analysis

async def seed_analyses():
    print("🚀 Iniciando seed de Análisis IA...")
    
    async with SessionLocal() as db:
        # 1. Obtener las primeras 10 predicciones que no tengan análisis
        stmt = select(Prediction).limit(10)
        result = await db.execute(stmt)
        predictions = result.scalars().all()
        
        if not predictions:
            print("⚠️ No hay predicciones en la base de datos para analizar.")
            return

        for pred in predictions:
            print(f"🧠 Generando análisis para Predicción ID: {pred.id} ({pred.match_id})")
            analysis = await get_or_generate_analysis(pred.match_id, db)
            if analysis:
                print(f"✅ Análisis generado: {analysis.id[:8]}...")
            else:
                print(f"❌ Error al generar para {pred.id}")

    print("🏁 Seed de Análisis IA completado.")

if __name__ == "__main__":
    asyncio.run(seed_analyses())
