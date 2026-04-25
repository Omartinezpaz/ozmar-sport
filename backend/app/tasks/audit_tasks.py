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
        # Para evitar duplicados, unimos con PredictionRecord
        stmt = (
            select(Prediction, Match)
            .join(Match, Prediction.match_id == Match.id)
            .outerjoin(PredictionRecord, PredictionRecord.match_id == Match.id)
            .where(Match.status == "FINISHED")
            .where(PredictionRecord.id == None) # Solo los que no tienen record
        )
        
        result = await db.execute(stmt)
        audited_count = 0
        
        for pred, match in result:
            # Determinar resultado real
            actual_outcome = "draw"
            if match.score_home is None or match.score_away is None:
                continue # No finalizado realmente
                
            if match.score_home > match.score_away:
                actual_outcome = "home"
            elif match.score_away > match.score_home:
                actual_outcome = "away"
            
            is_win = pred.pick == actual_outcome
            
            # Probabilidad del modelo (0.0 a 1.0)
            prob = (pred.confidence_score or 50.0) / 100.0
            
            # Métricas
            brier = calculate_brier_score(prob, is_win)
            odds = float(getattr(pred, 'market_odds', 2.0) or 2.0)
            pnl = (odds - 1) if is_win else -1.0
            
            record = PredictionRecord(
                match_id=match.id,
                predicted_outcome=pred.pick,
                actual_outcome=actual_outcome,
                ev_at_prediction=float(getattr(pred, 'ev_total', 0.0) or 0.0),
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
