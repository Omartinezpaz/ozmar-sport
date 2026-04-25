import asyncio
import logging
import sys
import os

# Ajustar path para importar app
sys.path.append(os.getcwd())

from app.database import async_session_maker
from app.services.livescore_client import LiveScoreClient
from app.services.data_ingestion import DataIngestionService

# Configurar logging para ver las advertencias
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def run_test():
    print("🚀 Iniciando Test de Sincronización...")
    async with async_session_maker() as db:
        client = LiveScoreClient()
        service = DataIngestionService(db, client)
        
        print("📥 Consultando Live Scores...")
        stats = await service.sync_live_scores()
        
        print("\n" + "="*40)
        print("📊 RESULTADOS DEL TEST")
        print("="*40)
        print(f"✅ Partidos Procesados: {stats.get('updated', 0)}")
        print(f"⚠️ Asignados a UNKNOWN: {stats.get('missing_competition', 0)}")
        print(f"❌ Errores: {stats.get('errors', 0)}")
        print("="*40)
        
        if stats.get('missing_competition', 0) > 0:
            print("\n🔍 Detalles de Inconsistencias:")
            print("Los partidos sin competition_id ya no se omiten.")
            print("Puedes verlos en: /api/v1/admin/missing-competitions")
        
        await client.aclose()

if __name__ == "__main__":
    asyncio.run(run_test())
