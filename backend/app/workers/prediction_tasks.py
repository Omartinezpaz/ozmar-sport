"""
Tareas Celery para el Motor de Predicciones (IA).
Implementación del Pipeline Híbrido (Poisson + XGBoost + LLM).
"""
import logging
import asyncio
from celery import shared_task
from app.database import async_session_maker
from app.services.prediction_service import PredictionService
from app.services.notification_service import NotificationService
from app.models.competition import Competition
from app.models.prediction import Prediction
from app.models.match import Match
from sqlalchemy.orm import joinedload
from sqlalchemy import select, and_
from datetime import timedelta, timezone

logger = logging.getLogger(__name__)

@shared_task(name="app.workers.prediction_tasks.generate_daily_predictions")
def generate_daily_predictions(limit: int = 20):
    """
    Busca partidos próximos que aún no tienen predicción y ejecuta el motor de IA.
    """
    logger.info("🤖 Iniciando tarea de generación de predicciones diarias...")
    
    async def _run():
        async with async_session_maker() as session:
            service = PredictionService()
            count = await service.predict_upcoming_matches(session, limit=limit)
            return count

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ Tarea completada. Se generaron {count} predicciones.")
        return count
    except Exception as e:
        logger.error(f"❌ Fallo en la tarea de predicción: {e}")
        return 0

@shared_task(name="app.workers.prediction_tasks.predict_single_match")
def predict_single_match(match_id: int, include_narrative: bool = False):
    """
    Genera la predicción para un partido específico. Por defecto sin narrativa para ahorrar CPU.
    """
    logger.info(f"🧠 Predicción para match_id={match_id} (narrativa={include_narrative})")
    
    async def _run():
        async with async_session_maker() as session:
            service = PredictionService()
            return await service.predict_match(session, match_id, include_narrative=include_narrative)

    try:
        asyncio.run(_run())
        return True
    except Exception as e:
        logger.error(f"❌ Error al predecir partido {match_id}: {e}")
        return False

@shared_task(name="app.workers.prediction_tasks.send_telegram_digest")
def send_telegram_digest():
    """
    Obtiene las mejores predicciones del día y las envía por Telegram.
    """
    logger.info("📱 Preparando digest diario para Telegram...")
    
    async def _run():
        async with async_session_maker() as session:
            # Obtener top 5 predicciones con confianza > 70%
            stmt = (
                select(Prediction)
                .options(
                    joinedload(Prediction.match).joinedload(Match.competition).joinedload(Competition.country),
                    joinedload(Prediction.match).joinedload(Match.home_team),
                    joinedload(Prediction.match).joinedload(Match.away_team)
                )
                .join(Match)
                .where(Match.status == 'scheduled')
                .order_by(Prediction.confidence_score.desc())
                .limit(5)
            )
            res = await session.execute(stmt)
            predictions = res.scalars().all()
            
            digest_data = []
            for p in predictions:
                home_win = p.home_win_prob > p.away_win_prob and p.home_win_prob > p.draw_prob
                away_win = p.away_win_prob > p.home_win_prob and p.away_win_prob > p.draw_prob
                
                pick = "Local" if home_win else ("Visitante" if away_win else "Empate")
                prob = max(p.home_win_prob, p.draw_prob, p.away_win_prob) * 100
                
                digest_data.append({
                    "league": p.match.competition.name,
                    "competition_id": p.match.competition_id,
                    "match": f"{p.match.home_team.name} vs {p.match.away_team.name}",
                    "pick": pick,
                    "prob": round(prob, 1),
                    "score": f"{p.predicted_score_home}-{p.predicted_score_away}",
                    "competition_type": p.match.competition.type,
                    "country_name": p.match.competition.country.name if p.match.competition.country else "International",
                    "home_team_id": p.match.home_team_id,
                    "away_team_id": p.match.away_team_id
                })
            
            await NotificationService.send_daily_digest(digest_data)
            return len(digest_data)

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ Digest enviado con {count} predicciones.")
        return True
    except Exception as e:
        logger.error(f"❌ Error enviando digest: {e}")
        return False


@shared_task(name="app.workers.prediction_tasks.send_match_preview_notifications")
def send_match_preview_notifications():
    """
    Busca partidos que empiezan en las próximas 2 horas y envía una vista previa.
    """
    logger.info("🏟️ Buscando partidos para vista previa...")
    
    async def _run():
        now = datetime.now(timezone.utc)
        start_window = now + timedelta(hours=1, minutes=45)
        end_window = now + timedelta(hours=2, minutes=15)
        
        async with async_session_maker() as session:
            # Buscar partidos con predicción que empiezan en ~2 horas
            stmt = (
                select(Match)
                .options(
                    joinedload(Match.competition).joinedload(Competition.country),
                    joinedload(Match.home_team),
                    joinedload(Match.away_team)
                )
                .join(Prediction, Match.id == Prediction.match_id)
                .where(Match.status == 'scheduled')
                .where(and_(Match.scheduled_at >= start_window, Match.scheduled_at <= end_window))
            )
            res = await session.execute(stmt)
            matches = res.scalars().all()
            
            if not matches:
                return 0
                
            sent_total = 0
            for m in matches:
                # Obtener la predicción para este partido
                pred_stmt = select(Prediction).where(Prediction.match_id == m.id)
                pred_res = await session.execute(pred_stmt)
                p = pred_res.scalar_one_or_none()
                
                if not p: continue
                
                home_win = p.home_win_prob > p.away_win_prob and p.home_win_prob > p.draw_prob
                away_win = p.away_win_prob > p.home_win_prob and p.away_win_prob > p.draw_prob
                pick = "Local" if home_win else ("Visitante" if away_win else "Empate")
                
                match_preview_data = {
                    "match_id": m.id,
                    "match_name": f"{m.home_team.name} vs {m.away_team.name}",
                    "league": m.competition.name,
                    "competition_id": m.competition_id,
                    "competition_type": m.competition.type,
                    "country_name": m.competition.country.name if m.competition.country else "International",
                    "home_team_id": m.home_team_id,
                    "away_team_id": m.away_team_id,
                    "start_time": m.scheduled_at.strftime("%H:%M UTC"),
                    "pick": pick,
                    "prob": round(max(p.home_win_prob, p.draw_prob, p.away_win_prob) * 100, 1),
                    "score": f"{p.predicted_score_home}-{p.predicted_score_away}"
                }
                
                # Usar el servicio para enviar (necesitamos un método nuevo o adaptar broadcast)
                # Vamos a añadirlo a NotificationService
                from app.services.notification_service import NotificationService
                sent = await NotificationService.broadcast_match_preview(match_preview_data)
                sent_total += sent
                
            return sent_total

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ Vista previa enviada para {count} usuarios.")
        return True
    except Exception as e:
        logger.error(f"❌ Error en vista previa: {e}")
        return False


@shared_task(name="app.workers.prediction_tasks.retrain_hybrid_model")
def retrain_hybrid_model():
    """
    Entrena de nuevo el modelo XGBoost usando los datos históricos más recientes.
    """
    logger.info("🧠 Iniciando re-entrenamiento del modelo híbrido...")
    
    try:
        from app.ml.training_pipeline import HybridTrainingPipeline
        from app.core.database import get_db_pool
        from datetime import datetime
        
        db_pool = get_db_pool()
        pipeline = HybridTrainingPipeline(db_pool)
        version = datetime.now().strftime("%Y.%m.%d-weekly")
        
        result = pipeline.run_full_pipeline(version_tag=version)
        
        if result['status'] == 'success':
            logger.info(f"✅ Re-entrenamiento completado: v{version}")
            # Opcional: Notificar por Telegram que el modelo se actualizó
            return True
        else:
            logger.error(f"❌ Fallo en pipeline de entrenamiento: {result.get('message')}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error crítico en re-entrenamiento: {e}")
        return False
