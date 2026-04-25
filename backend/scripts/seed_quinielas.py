import asyncio
import sys
import os
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

# Cargar variables de entorno antes de importar app
load_dotenv(".env")

# Añadir el directorio raíz al path para importar app
sys.path.append(os.getcwd())

from app.database import async_session_maker, engine
from app.models.quiniela import Quiniela, QuinielaEntry
from app.models.user import User
from sqlalchemy import select

async def seed_quinielas():
    async with async_session_maker() as db:
        # 1. Obtener el usuario admin
        result = await db.execute(select(User).where(User.username == "admin"))
        admin = result.scalar_one_or_none()
        
        if not admin:
            print("❌ Usuario 'admin' no encontrado. Por favor, corre el seeder de usuarios primero.")
            return

        print(f"🌱 Seedeando quinielas para el usuario: {admin.username}")

        # 2. Crear algunas Quinielas (Jornadas)
        jornadas = [
            {
                "name": "Jornada 32 - La Liga",
                "week": 32,
                "status": "settled",
                "prize": 1500.0,
                "start": datetime.now(timezone.utc) - timedelta(days=10),
                "end": datetime.now(timezone.utc) - timedelta(days=8)
            },
            {
                "name": "Champions League - Cuartos",
                "week": 4,
                "status": "live",
                "prize": 2500.0,
                "start": datetime.now(timezone.utc) - timedelta(days=2),
                "end": datetime.now(timezone.utc) + timedelta(days=1)
            },
            {
                "name": "Jornada 33 - Premier League",
                "week": 33,
                "status": "open",
                "prize": 1200.0,
                "start": datetime.now(timezone.utc) + timedelta(days=3),
                "end": datetime.now(timezone.utc) + timedelta(days=5)
            }
        ]

        for j_data in jornadas:
            # Verificar si ya existe
            q_check = await db.execute(select(Quiniela).where(Quiniela.name == j_data["name"]))
            if q_check.scalar_one_or_none():
                continue
                
            q = Quiniela(
                name=j_data["name"],
                season_week=j_data["week"],
                status=j_data["status"],
                prize_pool=j_data["prize"],
                start_date=j_data["start"],
                end_date=j_data["end"]
            )
            db.add(q)
            await db.flush() # Para obtener el ID

            # Crear entrada para el admin
            entry = QuinielaEntry(
                user_id=admin.id,
                quiniela_id=q.id,
                picks_json={"1": "1", "2": "X", "3": "2"}, # Mock picks
                points=25 if q.status == "settled" else (12 if q.status == "live" else 0),
                rank=14 if q.status == "settled" else None
            )
            db.add(entry)

        await db.commit()
        print("✅ Seed de Quinielas completado exitosamente.")

if __name__ == "__main__":
    asyncio.run(seed_quinielas())
