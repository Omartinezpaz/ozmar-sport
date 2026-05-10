
import asyncio
import os
import sys
from datetime import datetime, date, timedelta

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.join(os.getcwd(), "backend"))

import app
print(f"DEBUG: app imported from {app.__file__}")

from app.database import async_session_maker
from sqlalchemy import select, func
from app.models.match import Match

async def check_matches():
    async with async_session_maker() as db:
        # Contar total de partidos
        count_stmt = select(func.count(Match.id))
        total_matches = await db.scalar(count_stmt)
        print(f"Total de partidos en la BD: {total_matches}")
        
        # Contar partidos de hoy
        today_start = datetime.combine(date.today(), datetime.min.time())
        today_end = today_start + timedelta(days=1)
        today_stmt = select(func.count(Match.id)).where(Match.scheduled_at >= today_start, Match.scheduled_at < today_end)
        today_matches = await db.scalar(today_stmt)
        print(f"Partidos programados para hoy ({date.today()}): {today_matches}")
        
        # Si hay partidos hoy, mostrar los primeros 5 con sus xG
        if today_matches > 0:
            sample_stmt = select(Match).where(Match.scheduled_at >= today_start, Match.scheduled_at < today_end).limit(5)
            result = await db.execute(sample_stmt)
            samples = result.scalars().all()
            print("\nMuestra de partidos de hoy:")
            for m in samples:
                print(f"- ID: {m.id} | Status: {m.status} | Home xG: {m.home_xg} | Away xG: {m.away_xg}")
        else:
            # Buscar el partido más reciente
            recent_stmt = select(Match).order_by(Match.scheduled_at.desc()).limit(1)
            result = await db.execute(recent_stmt)
            recent = result.scalar_one_or_none()
            if recent:
                print(f"\nNo hay partidos hoy. El más reciente es del: {recent.scheduled_at}")
            else:
                print("\nNo se encontraron partidos en absoluto.")

if __name__ == "__main__":
    asyncio.run(check_matches())
