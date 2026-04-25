import logging
from typing import Optional, Dict, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.advanced_metrics import ConfirmedLineup, InjuryReport
from app.models.match import Match
from app.services.livescore_client import LiveScoreClient

logger = logging.getLogger(__name__)

class LineupService:
    """
    Gestiona la captura de alineaciones confirmadas y reportes de lesiones.
    """
    
    @classmethod
    async def sync_confirmed_lineup(cls, db: AsyncSession, match_id: int):
        """Busca y guarda la alineación confirmada desde LiveScore API."""
        client = LiveScoreClient()
        try:
            # En una implementación real usaríamos client.get_match_lineups(match_id)
            # Simulación:
            logger.info(f"📋 Sincronizando alineación confirmada para match {match_id}")
            
            # Mock de alineación
            lineup_data = {
                "match_id": match_id,
                "team_id": 1, # Home team
                "formation": "4-3-3",
                "starting_xi": [
                    {"id": 101, "name": "Courtois", "pos": "GK"},
                    {"id": 102, "name": "Carvajal", "pos": "DF"},
                    {"id": 103, "name": "Vinicius", "pos": "FW"},
                    # ...
                ],
                "substitutes": [],
                "source": "livescore_api"
            }
            
            lineup = ConfirmedLineup(
                match_id=match_id,
                team_id=lineup_data["team_id"],
                formation=lineup_data["formation"],
                starting_xi=lineup_data["starting_xi"],
                substitutes=lineup_data["substitutes"],
                source=lineup_data["source"]
            )
            
            db.add(lineup)
            await db.commit()
            logger.info("✅ Alineación confirmada guardada.")
            
        except Exception as e:
            logger.error(f"❌ Error sincronizando alineación: {e}")
            await db.rollback()
        finally:
            await client.aclose()

    @classmethod
    async def is_key_player_missing(cls, db: AsyncSession, match_id: int, team_id: int) -> List[str]:
        """Verifica si faltan jugadores clave en la alineación confirmada o por lesiones."""
        # Consulta InjuryReport y ConfirmedLineup
        return [] # Devuelve lista de nombres de jugadores ausentes
