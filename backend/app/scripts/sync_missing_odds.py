# backend/app/scripts/sync_missing_odds.py
import asyncio
import os
import sys
from sqlalchemy import select

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.services.livescore_client import LiveScoreClient
from app.services.data_ingestion import DataIngestionService
from app.models.match import Match
from app.models.prediction import Prediction

async def sync_missing_odds():
    async with async_session_maker() as db:
        client = LiveScoreClient()
        service = DataIngestionService(db, client)
        
        try:
            print("📈 Buscando partidos con predicción pero sin cuotas...")
            stmt = (
                select(Match.id)
                .join(Prediction, Prediction.match_id == Match.id)
                .where(Match.status == 'scheduled')
                .limit(100)
            )
            res = await db.execute(stmt)
            ids = res.scalars().all()
            
            print(f"🔎 Encontrados {len(ids)} partidos. Iniciando descarga de cuotas...")
            
            count = 0
            for m_id in ids:
                success = await service.sync_odds(m_id)
                if success:
                    count += 1
                await asyncio.sleep(0.5)
                if count % 5 == 0:
                    print(f"   - {count} cuotas obtenidas...")
            
            print(f"✅ Proceso finalizado. Total: {count} cuotas.")
            
            # 2. Correr el Radar para generar las Value Bets
            print("🔍 Ejecutando Radar de Valor...")
            from app.services.value_bet_engine import ValueBetEngine
            found = await ValueBetEngine.run_scan(db)
            print(f"🚀 Radar finalizado. Se detectaron {found} apuestas de valor.")

        except Exception as e:
            print(f"❌ Error: {e}")
        finally:
            await client.aclose()

if __name__ == "__main__":
    asyncio.run(sync_missing_odds())
