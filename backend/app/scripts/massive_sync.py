# backend/app/scripts/massive_sync.py
import asyncio
import os
import sys
from datetime import datetime, timedelta, timezone

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy import select
from app.database import async_session_maker
from app.services.livescore_client import LiveScoreClient
from app.services.data_ingestion import DataIngestionService

async def massive_sync():
    async with async_session_maker() as db:
        client = LiveScoreClient()
        service = DataIngestionService(db, client)
        
        try:
            print("Iniciando Sincronizacion Masiva...")
            
            # 1. Sincronizar catálogo maestro (Países y Ligas)
            print("Actualizando catalogo de ligas...")
            await service.sync_countries_and_competitions()
            
            # 2. Sincronizar Historial (últimos 15 días) para tener datos para Poisson
            print("Sincronizando historial de los ultimos 15 días...")
            for i in range(15, 0, -1):
                date_str = (datetime.now(timezone.utc) - timedelta(days=i)).strftime("%Y-%m-%d")
                print(f"Procesando historial: {date_str}")
                await service.sync_fixtures(date=date_str)
                await asyncio.sleep(1) # Evitar rate limit
            
            # 3. Sincronizar Próximos Partidos (próximos 7 días)
            print("Sincronizando proximos 7 dias...")
            for i in range(8):
                date_str = (datetime.now(timezone.utc) + timedelta(days=i)).strftime("%Y-%m-%d")
                print(f"Procesando fixtures: {date_str}")
                await service.sync_fixtures(date=date_str)
                await asyncio.sleep(1)
            
            # 5. Generar Predicciones para los partidos sincronizados
            print("Generando predicciones para todos los partidos proximos...")
            from app.services.prediction_service import PredictionService
            pred_service = PredictionService()
            count = await pred_service.predict_upcoming_matches(db, limit=500)
            print(f"Se generaron {count} nuevas predicciones.")
            
            # 6. Sincronizar CUOTAS para que el Radar funcione
            print("Sincronizando cuotas de mercado (Odds)...")
            from app.models.match import Match
            upcoming_stmt = select(Match.id).where(Match.status == 'scheduled').limit(200)
            upcoming_res = await db.execute(upcoming_stmt)
            upcoming_ids = upcoming_res.scalars().all()
            
            odds_count = 0
            for m_id in upcoming_ids:
                success = await service.sync_odds(m_id)
                if success: odds_count += 1
                if odds_count % 10 == 0: print(f"   - {odds_count} cuotas procesadas...")
                await asyncio.sleep(0.5)
            
            print(f"Se sincronizaron {odds_count} cuotas de mercado.")

            print("Sincronizacion masiva completada con exito.")
            
        except Exception as e:
            print(f"Error en sincronizacion masiva: {e}")
        finally:
            await client.aclose()

if __name__ == "__main__":
    asyncio.run(massive_sync())
