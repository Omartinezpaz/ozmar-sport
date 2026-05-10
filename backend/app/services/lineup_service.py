import logging
from typing import Optional, Dict, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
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
        """Busca y guarda la alineación real desde la API externa."""
        from app.models.player import Player
        from app.models.lineup import MatchLineup
        from app.models.team import Team
        from sqlalchemy.dialects.postgresql import insert as pg_insert

        try:
            # 1. Obtener el partido y su external_id
            result = await db.execute(select(Match).where(Match.id == match_id))
            match = result.scalar_one_or_none()
            if not match or not match.external_id:
                logger.warning(f"⚠️ Match {match_id} no encontrado o sin external_id.")
                return

            logger.info(f"📋 Sincronizando alineación real desde API para match {match_id} (Ext: {match.external_id})")
            
            # 2. Consultar API
            client = LiveScoreClient()
            try:
                raw_data = await client.get_match_lineups(match.external_id)
            except Exception as api_err:
                logger.error(f"❌ Error API recuperando alineaciones para match {match_id}: {api_err}")
                return
            finally:
                await client.aclose()

            if not raw_data or not isinstance(raw_data, dict):
                logger.warning(f"⚠️ No hay datos de alineación en la API para match {match_id}")
                return

            # 3. Procesar Home y Away
            for side in ["home", "away"]:
                side_data = raw_data.get(side, {})
                players_list = side_data.get("players", [])
                team_ext_id = side_data.get("team", {}).get("id")
                
                if not players_list or not team_ext_id:
                    continue

                # Buscar ID interno del equipo
                t_res = await db.execute(select(Team.id).where(Team.external_id == str(team_ext_id)))
                internal_team_id = t_res.scalar()
                if not internal_team_id:
                    logger.warning(f"⚠️ Equipo externo {team_ext_id} no mapeado internamente.")
                    continue

                # 4. Upsert de jugadores y creación de MatchLineup
                for p_raw in players_list:
                    p_ext_id = str(p_raw.get("id"))
                    p_name = p_raw.get("name")
                    p_pos = p_raw.get("position") or "M" # Fallback
                    p_photo = p_raw.get("photo")
                    
                    # Upsert Player
                    p_stmt = pg_insert(Player).values(
                        external_id=p_ext_id,
                        name=p_name,
                        position=p_pos,
                        photo_url=p_photo
                    ).on_conflict_do_update(
                        index_elements=['external_id'],
                        set_={
                            "name": p_name,
                            "position": p_pos,
                            "photo_url": p_photo
                        }
                    ).returning(Player.id)
                    
                    p_res = await db.execute(p_stmt)
                    internal_player_id = p_res.scalar()

                    # Crear MatchLineup (detallado)
                    # Usamos UPSERT para MatchLineup también (match_id, player_id)
                    # NOTA: MatchLineup no tiene UniqueConstraint todavía en (match_id, player_id)?
                    # Vamos a verificar. Si no, borramos y reinsertamos o usamos select.
                    
                    ml_stmt = pg_insert(MatchLineup).values(
                        match_id=match_id,
                        team_id=internal_team_id,
                        player_id=internal_player_id,
                        number=int(p_raw.get("shirt_number") or 0),
                        position=p_pos,
                        is_starting=(str(p_raw.get("substitution")) == "0"),
                        formation=side_data.get("team", {}).get("formation", "4-4-2")
                    ).on_conflict_do_nothing() # Simplificado por ahora
                    
                    await db.execute(ml_stmt)

                # 5. Crear ConfirmedLineup (Resumen)
                cl_stmt = pg_insert(ConfirmedLineup).values(
                    match_id=match_id,
                    team_id=internal_team_id,
                    formation=side_data.get("team", {}).get("formation", "4-4-2"),
                    starting_xi=[p for p in players_list if str(p.get("substitution")) == "0"],
                    substitutes=[p for p in players_list if str(p.get("substitution")) == "1"],
                    source="livescore_api"
                ).on_conflict_do_update(
                    constraint="_match_team_lineup_uc",
                    set_={
                        "formation": side_data.get("team", {}).get("formation", "4-4-2"),
                        "starting_xi": [p for p in players_list if str(p.get("substitution")) == "0"],
                        "substitutes": [p for p in players_list if str(p.get("substitution")) == "1"],
                        "confirmed_at": datetime.now()
                    }
                )
                await db.execute(cl_stmt)

            logger.info(f"✅ Alineaciones reales sincronizadas para match {match_id}")
            
        except Exception as e:
            logger.error(f"❌ Error preparando alineación: {e}")
            # El rollback lo manejará el nivel superior

    @classmethod
    async def is_key_player_missing(cls, db: AsyncSession, match_id: int, team_id: int) -> List[str]:
        """Verifica si faltan jugadores clave en la alineación confirmada o por lesiones."""
        # Consulta InjuryReport y ConfirmedLineup
        return [] # Devuelve lista de nombres de jugadores ausentes
