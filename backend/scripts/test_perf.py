import asyncio
import time
from datetime import datetime, date, timedelta
from app.database import async_session_maker
from app.services.match_service import MatchService

async def test_query_perf():
    print("[OZMAR] Testeando performance de consulta radar...")
    start = time.time()
    async with async_session_maker() as db:
        service = MatchService()
        matches = await service.get_today_matches(db)
        end = time.time()
        print(f"Partidos: {len(matches)} en {end - start:.4f}s")

if __name__ == "__main__":
    asyncio.run(test_query_perf())
