import asyncio
import logging
from datetime import datetime, date, timezone
from celery import shared_task
from sqlalchemy import select, text
from app.database import async_session_maker
from app.models.prediction import Prediction
from app.models.prediction_record import PredictionRecord
from app.models.match import Match
from app.services.kelly_engine import KellyStakeCalculator # Para re-cálculos si fuera necesario

logger = logging.getLogger(__name__)

def _run_async(coro):
    """Ejecuta corutinas async dentro de workers Celery."""
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    return loop.run_until_complete(coro)

def calculate_brier_score(prob: float, outcome: bool) -> float:
    """Calcula el Brier Score para una predicción binaria: (p - o)^2"""
    o = 1.0 if outcome else 0.0
    return round((prob - o) ** 2, 4)

@shared_task(bind=True, name="app.tasks.audit_tasks.audit_daily_predictions")
def audit_daily_predictions(self):
    """Tarea Celery wrapper."""
    try:
        count = _run_async(run_audit_logic())
        logger.info(f"✅ Auditoría completada: {count} predicciones procesadas.")
        return count
    except Exception as exc:
        logger.error(f"❌ Error en auditoría: {exc}")
        raise self.retry(exc=exc, countdown=300)

async def run_audit_logic():
    """Lógica central de auditoría asíncrona."""
    async with async_session_maker() as db:
        logger.info("📊 Iniciando auditoría diaria de predicciones...")
        
        # 1. Buscar matches finalizados que tengan predicciones y que NO hayan sido auditados aún
        stmt = (
            select(Prediction, Match)
            .join(Match, Prediction.match_id == Match.id)
            .outerjoin(PredictionRecord, PredictionRecord.match_id == Match.id)
            .where(Match.status.in_(["finished", "FT", "AET", "PEN"]))
            .where(PredictionRecord.id == None) 
        )
        
        result = await db.execute(stmt)
        audited_count = 0
        
        for pred, match in result:
            if match.score_home is None or match.score_away is None:
                continue
                
            # Determinar resultado real (1, X, 2)
            actual_1x2 = match.result # '1', 'X', '2'
            
            # Determinar pick de la IA (mayor probabilidad)
            probs = {
                "1": pred.home_win_prob,
                "X": pred.draw_prob,
                "2": pred.away_win_prob
            }
            predicted_outcome = max(probs, key=probs.get)
            
            is_win = (predicted_outcome == actual_1x2)
            
            # Probabilidad del modelo (0.0 a 1.0)
            prob = probs[predicted_outcome]
            
            # Métricas
            brier = calculate_brier_score(prob, is_win)
            
            # Cuota tomada
            odds = pred.odds_taken or 1.0
            if actual_1x2 == '1': odds = pred.market_odds_home or odds
            elif actual_1x2 == 'X': odds = pred.market_odds_draw or odds
            elif actual_1x2 == '2': odds = pred.market_odds_away or odds

            pnl = (odds - 1) if is_win else -1.0
            
            record = PredictionRecord(
                match_id=match.id,
                predicted_outcome=predicted_outcome,
                actual_outcome=actual_1x2,
                ev_at_prediction=float(pred.ev_value or 0.0),
                odds_taken=odds,
                is_win=is_win,
                profit_loss=pnl,
                brier_score=brier,
                calibration_error=round(abs(prob - (1.0 if is_win else 0.0)), 4)
            )
            db.add(record)
            audited_count += 1
            
        await db.commit()
        return audited_count
