import asyncio
from datetime import datetime, date, timedelta
from sqlalchemy import update
from app.database import async_session_maker
from app.models.match import Match

async def fix_match_dates():
    print("[OZMAR] Actualizando fechas de partidos para que aparezcan hoy...")
    async with async_session_maker() as db:
        today = datetime.combine(date.today(), datetime.min.time()) + timedelta(hours=15) # 3:00 PM
        
        # Actualizar todos los partidos para que sean hoy a distintas horas
        stmt = update(Match).values(scheduled_at=today)
        await db.execute(stmt)
        
        # Poner algunos un poco más tarde
        from sqlalchemy import select
        r = await db.execute(select(Match).limit(5))
        matches = r.scalars().all()
        for i, m in enumerate(matches):
            m.scheduled_at = today + timedelta(hours=i)
            
        await db.commit()
        print("[OZMAR] Fechas actualizadas correctamente.")

if __name__ == "__main__":
    asyncio.run(fix_match_dates())
