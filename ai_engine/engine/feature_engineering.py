"""Construcción de features estadísticos para un partido"""
import logging
import numpy as np
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine
from engine.config import ai_config

logger = logging.getLogger(__name__)

class FeatureEngineer:
    def __init__(self, db_engine: Optional[AsyncEngine] = None):
        self.db = db_engine or create_async_engine(ai_config.DATABASE_URL)

    async def extract_match_features(self, match_id: int) -> Dict[str, Any]:
        """Extrae todas las métricas necesarias para predecir un partido."""
        async with self.db.connect() as conn:
            # 1. Datos base del partido
            match_sql = """
                SELECT m.home_team_id, m.away_team_id, m.scheduled_at, c.name as competition
                FROM matches m JOIN competitions c ON m.competition_id = c.id WHERE m.id = :mid
            """
            match_res = await conn.execute(text(match_sql), {"mid": match_id})
            row = match_res.mappings().first()
            if not row: raise ValueError(f"Match {match_id} not found")

            home_id, away_id = row["home_team_id"], row["away_team_id"]
            
            # 2. Forma reciente (últimos 5 partidos)
            form_sql = """
                SELECT 
                    SUM(CASE WHEN t.id = m.home_team_id THEN m.score_home ELSE m.score_away END) as goals_for,
                    SUM(CASE WHEN t.id = m.home_team_id THEN m.score_away ELSE m.score_home END) as goals_against,
                    COUNT(*) as games_played,
                    AVG(m.score_home) as avg_score_home, AVG(m.score_away) as avg_score_away
                FROM matches m, teams t
                WHERE (m.home_team_id = :tid OR m.away_team_id = :tid) 
                  AND m.status = 'finished' AND m.scheduled_at < :date
                GROUP BY t.id
            """
            home_form = await conn.execute(text(form_sql), {"tid": home_id, "date": row["scheduled_at"]})
            away_form = await conn.execute(text(form_sql), {"tid": away_id, "date": row["scheduled_at"]})
            
            h_form = home_form.mappings().first() or {}
            a_form = away_form.mappings().first() or {}

            # 3. ELO Rating (simplificado)
            elo_sql = "SELECT elo_rating FROM teams WHERE id = :tid"
            h_elo = await conn.scalar(text(elo_sql), {"tid": home_id}) or 1500
            a_elo = await conn.scalar(text(elo_sql), {"tid": away_id}) or 1500

            # 4. Días de descanso
            rest_days = (row["scheduled_at"] - datetime.now(timezone.utc)).days

            return {
                "match_id": match_id,
                "home_team": home_id, "away_team": away_id,
                "h_goals_for_avg": h_form.get("avg_score_home", 1.2),
                "h_goals_against_avg": h_form.get("avg_score_away", 1.1),
                "a_goals_for_avg": a_form.get("avg_score_home", 1.0),
                "a_goals_against_avg": a_form.get("avg_score_away", 1.3),
                "h_elo": float(h_elo), "a_elo": float(a_elo),
                "rest_days": max(0, rest_days),
                "competition_importance": 1.0 if "Cup" in row["competition"] else 0.8
            }
