"""
Script de Seed/Inyección de Datos de Prueba (Mock Data)
Genera un ecosistema realista para validación de UI, API y Pipeline.
Uso: python -m scripts.seed_data
"""
import asyncio
import os
import sys
import logging
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy import text, select, delete
import uuid, random

# Ajustar ruta para importar modelos del backend
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.database import Base
from app.models import (
    Country, Team, Match, Competition, CompetitionSeason, Player,
    MatchEvent, MatchStatistic, Standing, Prediction, User, CompetitionGroup,
    Federation, UserSubscription, TelegramUser, SubscriptionPlan
)

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger(__name__)

# Configuración DB Async
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://ozmar:ozmar_password@localhost:5432/ozmar_sport")
engine = create_async_engine(DATABASE_URL, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def seed_users(session: AsyncSession):
    from app.core.security import get_password_hash
    user = User(
        username="admin",
        email="admin@ozmar-sport.com",
        password_hash=get_password_hash("admin123"),
        role="admin",
        is_active=True,
        first_name="Admin",
        last_name="Ozmar"
    )
    session.add(user)
    await session.flush()
    logger.info("👤 Usuario admin creado: admin / admin123")

async def init_db():
    """Drops and Recreates tables for a fresh schema with CASCADE support."""
    logger.info("💥 Reiniciando esquema de base de datos (DROP & CREATE CASCADE)...")
    async with engine.begin() as conn:
        # Drop views first to avoid dependency errors
        await conn.execute(text("DROP VIEW IF EXISTS v_today_matches CASCADE;"))
        await conn.execute(text("DROP VIEW IF EXISTS v_live_matches CASCADE;"))
        
        # Drop all tables with CASCADE manually or via metadata
        # Since drop_all doesn't support CASCADE, we can do it via raw SQL for all tables
        result = await conn.execute(text(
            "SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public';"
        ))
        tables = result.scalars().all()
        if tables:
            tables_str = ", ".join(f'"{table}"' for table in tables)
            await conn.execute(text(f"DROP TABLE IF EXISTS {tables_str} CASCADE;"))
            
        await conn.run_sync(Base.metadata.create_all)
    logger.info("✅ Esquema reconstruido exitosamente.")

async def seed_countries(session: AsyncSession) -> dict:
    data = [
        {"name": "España", "code": "ESP"},
        {"name": "Inglaterra", "code": "ENG"},
        {"name": "Alemania", "code": "GER"},
        {"name": "Francia", "code": "FRA"}
    ]
    objs = [Country(**d) for d in data]
    session.add_all(objs)
    await session.flush()
    return {c.name: c.id for c in objs}

async def seed_competitions(session: AsyncSession, countries: dict) -> dict:
    data = [
        {"external_id": "laliga", "name": "LaLiga EA Sports", "slug": "laliga", "country_id": countries["España"], "type": "league"},
        {"external_id": "epl", "name": "Premier League", "slug": "premier-league", "country_id": countries["Inglaterra"], "type": "league"},
        {"external_id": "ucl", "name": "UEFA Champions League", "slug": "champions-league", "country_id": countries["España"], "type": "cup"}
    ]
    objs = [Competition(**d) for d in data]
    session.add_all(objs)
    await session.flush()
    
    # Temporadas
    seasons = []
    for c in objs:
        seasons.append(CompetitionSeason(
            competition_id=c.id, year=2025, is_current=True
        ))
    session.add_all(seasons)
    await session.flush()
    return {c.slug: c.id for c in objs}, {c.id: seasons[i].id for i, c in enumerate(objs)}

async def seed_teams(session: AsyncSession, countries: dict) -> dict:
    data = [
        {"external_id": "rm", "name": "Real Madrid", "slug": "real-madrid", "country_id": countries["España"], "logo_url": "https://example.com/rm.png"},
        {"external_id": "fcb", "name": "FC Barcelona", "slug": "barcelona", "country_id": countries["España"], "logo_url": "https://example.com/fcb.png"},
        {"external_id": "mci", "name": "Manchester City", "slug": "man-city", "country_id": countries["Inglaterra"], "logo_url": "https://example.com/mci.png"},
        {"external_id": "ars", "name": "Arsenal FC", "slug": "arsenal", "country_id": countries["Inglaterra"], "logo_url": "https://example.com/ars.png"},
        {"external_id": "bav", "name": "Bayern Munich", "slug": "bayern-munich", "country_id": countries["Alemania"], "logo_url": "https://example.com/bav.png"}
    ]
    objs = [Team(**d) for d in data]
    session.add_all(objs)
    await session.flush()
    return {t.slug: t.id for t in objs}

async def seed_matches(session: AsyncSession, comp_ids: dict, season_ids: dict, teams: dict):
    now = datetime.now(timezone.utc)
    data = [
        # Finalizado
        {"external_id": "m1", "competition_id": comp_ids["laliga"], "season_id": season_ids[comp_ids["laliga"]], "home_team_id": teams["real-madrid"], "away_team_id": teams["barcelona"], "scheduled_at": now - timedelta(hours=2), "status": "finished", "score_home": 2, "score_away": 1},
        # En Vivo
        {"external_id": "m2", "competition_id": comp_ids["premier-league"], "season_id": season_ids[comp_ids["premier-league"]], "home_team_id": teams["man-city"], "away_team_id": teams["arsenal"], "scheduled_at": now - timedelta(minutes=45), "status": "live", "score_home": 1, "score_away": 1, "minute": 52},
        # Programado (hoy)
        {"external_id": "m3", "competition_id": comp_ids["champions-league"], "season_id": season_ids[comp_ids["champions-league"]], "home_team_id": teams["bayern-munich"], "away_team_id": teams["real-madrid"], "scheduled_at": now + timedelta(hours=6), "status": "scheduled"}
    ]
    objs = [Match(**d) for d in data]
    session.add_all(objs)
    await session.flush()
    return [m.id for m in objs]

async def seed_standings(session: AsyncSession, comp_ids: dict, teams: dict):
    standings = [
        {"competition_id": comp_ids["laliga"], "team_id": teams["real-madrid"], "rank": 1, "played": 11, "win": 9, "draw": 1, "lose": 1, "goals_for": 28, "goals_against": 8, "points": 28},
        {"competition_id": comp_ids["laliga"], "team_id": teams["barcelona"], "rank": 2, "played": 11, "win": 8, "draw": 2, "lose": 1, "goals_for": 25, "goals_against": 10, "points": 26}
    ]
    session.add_all([Standing(**d) for d in standings])
    await session.flush()

async def seed_predictions(session: AsyncSession, match_ids: list):
    preds = [
        {"match_id": match_ids[2], "home_win_prob": 0.42, "draw_prob": 0.28, "away_win_prob": 0.30, "predicted_score_home": 2, "predicted_score_away": 1, "confidence_score": 74.5, "ai_reasoning": "Análisis táctico profundo..."},
        {"match_id": match_ids[0], "home_win_prob": 0.58, "draw_prob": 0.22, "away_win_prob": 0.20, "predicted_score_home": 2, "predicted_score_away": 0, "confidence_score": 81.0, "ai_reasoning": "Dominio histórico..."}
    ]
    session.add_all([Prediction(**d) for d in preds])
    await session.flush()

async def main():
    logger.info("🚀 Iniciando Seed de Datos para OZMAR-SPORT...")
    await init_db()
    async with async_session() as session:
        try:
            # clear_db ya no es necesario si hacemos drop_all
            countries = await seed_countries(session)
            comp_ids, season_ids = await seed_competitions(session, countries)
            team_ids = await seed_teams(session, countries)
            match_ids = await seed_matches(session, comp_ids, season_ids, team_ids)
            await seed_standings(session, comp_ids, team_ids)
            await seed_predictions(session, match_ids)
            await seed_users(session)
            await session.commit()
            logger.info("✅ Seed completado exitosamente.")
        except Exception as e:
            await session.rollback()
            logger.error(f"❌ Error en seed: {e}")
            raise

if __name__ == "__main__":
    asyncio.run(main())
