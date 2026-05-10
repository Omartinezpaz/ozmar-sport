# backend/app/scripts/seed_financial.py
import asyncio
import random
import uuid
from datetime import datetime, timedelta
import sys
import os

# Añadir el path raíz para importar app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
# Importar todos los modelos para asegurar que el registro de SQLAlchemy esté completo
from app.models.user import User
from app.models.prediction import Prediction
from app.models.prediction_analysis import PredictionAnalysis
from app.models.match import Match
from app.models.country import Country
from app.models.team import Team
from sqlalchemy import select

PLANS = ['free'] * 70 + ['pro'] * 20 + ['elite'] * 10  # 70/20/10 split

async def seed_financial_data():
    print("Iniciando generacion de datos financieros de prueba...")
    async with async_session_maker() as db:
        for i in range(200):
            email = f"financial_test_{i}@ozmar.test"
            
            # Verificar si existe
            stmt = select(User).where(User.email == email)
            result = await db.execute(stmt)
            user = result.scalar_one_or_none()
            
            days_ago = random.randint(0, 90)
            created_at = datetime.utcnow() - timedelta(days=days_ago, hours=random.randint(0, 23))
            
            if not user:
                user = User(
                    email=email,
                    username=f"fin_tester_{i}",
                    role=random.choice(PLANS),
                    password_hash="dummy_hash_for_testing",
                    is_active=True,
                    created_at=created_at,
                    updated_at=created_at
                )
                db.add(user)
            else:
                user.role = random.choice(PLANS)
                user.is_active = True
                user.updated_at = datetime.utcnow()
        
        await db.commit()
        print("200 usuarios de prueba generados para el dashboard financiero.")

if __name__ == "__main__":
    asyncio.run(seed_financial_data())
