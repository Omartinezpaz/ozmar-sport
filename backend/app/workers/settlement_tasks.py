"""Tarea Celery para liquidación de predicciones (Settlement)."""
import logging
import asyncio
from celery import shared_task
from app.database import async_session_maker
from app.models.prediction_record import PredictionRecord
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.betting import BettingPick
from datetime import datetime, timezone
from sqlalchemy import select

logger = logging.getLogger(__name__)

@shared_task(name="app.workers.settlement_tasks.post_match_settlement", bind=True, max_retries=3, default_retry_delay=120)
def post_match_settlement(self, match_id: int):
    """
    Analiza el resultado final de un partido y liquida la predicción asociada.
    """
    async def _run():
        async with async_session_maker() as session:
            # 1. Obtener el partido finalizado
            stmt = select(Match).where(Match.id == match_id, Match.status == "finished")
            res = await session.execute(stmt)
            match = res.scalar_one_or_none()
            
            if not match:
                return {"status": "skipped", "reason": "match_not_finished_or_not_found"}

            # 2. Obtener la predicción vinculada
            stmt = select(Prediction).where(Prediction.match_id == match_id)
            res = await session.execute(stmt)
            pred = res.scalar_one_or_none()
            
            if not pred:
                return {"status": "skipped", "reason": "no_prediction_found"}

            # 3. Lógica de liquidación
            # Resultado real
            score_text = f"{match.score_home}-{match.score_away}"
            actual_1x2 = "home" if match.score_home > match.score_away else \
                         "draw" if match.score_home == match.score_away else "away"
            
            # Determinamos el pick de la IA (el de mayor prob)
            probs = {
                "home": pred.home_win_prob,
                "draw": pred.draw_prob,
                "away": pred.away_win_prob
            }
            predicted_pick = max(probs, key=probs.get)
            
            is_win = (predicted_pick == actual_1x2)
            
            # Datos de la predicción
            odds_taken = pred.best_odds or 1.0
            ev_value = pred.value_edge or 0.0
            
            # Cálculo de P&L (Profit & Loss) basado en stake de 1 unidad
            profit_loss = (odds_taken - 1) if is_win else -1.0

            record = PredictionRecord(
                match_id=match_id,
                predicted_outcome=predicted_pick,
                actual_outcome=score_text,
                ev_at_prediction=ev_value,
                odds_taken=odds_taken,
                is_win=is_win,
                profit_loss=profit_loss
            )
            
            # 4. Liquidar Picks de Usuarios (Mi Quiniela)
            stmt_picks = select(BettingPick).where(BettingPick.match_id == match_id, BettingPick.status == "pending")
            res_picks = await session.execute(stmt_picks)
            user_picks = res_picks.scalars().all()
            
            for pick in user_picks:
                pick_won = False
                # Lógica básica para 1X2 (se puede extender para Over/Under etc)
                if pick.pick_type == '1X2':
                    if pick.selected_outcome == 'home_win' and actual_1x2 == 'home': pick_won = True
                    elif pick.selected_outcome == 'draw' and actual_1x2 == 'draw': pick_won = True
                    elif pick.selected_outcome == 'away_win' and actual_1x2 == 'away': pick_won = True
                
                # BTTS
                elif pick.pick_type == 'btts':
                    both_scored = match.score_home > 0 and match.score_away > 0
                    if pick.selected_outcome == 'yes' and both_scored: pick_won = True
                    elif pick.selected_outcome == 'no' and not both_scored: pick_won = True
                
                pick.status = "won" if pick_won else "lost"
                # Calcular P&L para el usuario
                pick.pnl = (pick.actual_odds - 1) * pick.suggested_stake if pick_won else -pick.suggested_stake
                
                logger.info(f"   - Settle User Pick {pick.id}: {pick.status} | P&L: {pick.pnl}")
                
                # Notificar al usuario (vía Celery)
                from app.workers.notification_tasks import notify_user_pick_settlement
                notify_user_pick_settlement.delay(
                    pick.user_id, 
                    f"{match.home_team.name} vs {match.away_team.name}", 
                    pick.status, 
                    float(pick.pnl)
                )

            await session.commit()
            logger.info(f"✅ Liquidado Match {match_id} | Resultado: {score_text} | IA Pick: {predicted_pick} | Win: {is_win} | P&L: {profit_loss}")
            return {"status": "settled", "is_win": is_win, "pnl": profit_loss, "user_picks_settled": len(user_picks)}

    try:
        return asyncio.run(_run())
    except Exception as e:
        logger.error(f"❌ Error liquidando partido {match_id}: {e}")
        raise self.retry(exc=e)
