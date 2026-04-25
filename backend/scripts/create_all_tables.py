import asyncio
from app.database import engine, Base
# Import all models to ensure they are registered with Base
from app.models.user import User
from app.models.match import Match
from app.models.competition import Competition
from app.models.prediction import Prediction
from app.models.value_bet import ValueBetScan, DetectedValueBet
from app.models.betting import BettingSlip, BettingPick
from app.models.bankroll import UserBankrollSettings
from app.models.advanced_metrics import PlayerXGStats, ConfirmedLineup, InjuryReport

async def create_tables():
    async with engine.begin() as conn:
        # En producción se usaría Alembic, esto es para desarrollo/test
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Tablas creadas correctamente.")

if __name__ == "__main__":
    asyncio.run(create_tables())
