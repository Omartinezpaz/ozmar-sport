# backend/app/services/prediction_service.py
import logging
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.prediction import Prediction
from app.models.match import Match
from app.ai.pipeline import PredictionPipeline

logger = logging.getLogger(__name__)

class PredictionService:
    async def predict_match(self, db: AsyncSession, match_id: int) -> Optional[Prediction]:
        """
        Genera una predicción usando el motor de IA y la persiste en la DB.
        """
        try:
            # 1. Ejecutar Pipeline de IA
            pipeline = PredictionPipeline(db)
            result = await pipeline.generate(match_id)
            
            # 2. Buscar si ya existe una predicción para este partido
            stmt = select(Prediction).where(Prediction.match_id == match_id)
            db_res = await db.execute(stmt)
            existing_prediction = db_res.scalar_one_or_none()
            
            if existing_prediction:
                # Actualizar existente
                existing_prediction.home_win_prob = result['home_win_prob']
                existing_prediction.draw_prob = result['draw_prob']
                existing_prediction.away_win_prob = result['away_win_prob']
                existing_prediction.predicted_score_home = result['predicted_score_home']
                existing_prediction.predicted_score_away = result['predicted_score_away']
                existing_prediction.confidence_score = result['confidence_score']
                existing_prediction.confidence = result['confidence']
                existing_prediction.pick = result['pick']
                existing_prediction.ev_value = result['ev_value']
                existing_prediction.stake_unit = result['stake_unit']
                existing_prediction.ai_reasoning = result['ai_reasoning']
                prediction = existing_prediction
            else:
                # Crear nueva
                prediction = Prediction(
                    match_id=match_id,
                    home_win_prob=result['home_win_prob'],
                    draw_prob=result['draw_prob'],
                    away_win_prob=result['away_win_prob'],
                    predicted_score_home=result['predicted_score_home'],
                    predicted_score_away=result['predicted_score_away'],
                    confidence_score=result['confidence_score'],
                    confidence=result['confidence'],
                    pick=result['pick'],
                    ev_value=result['ev_value'],
                    stake_unit=result['stake_unit'],
                    ai_reasoning=result['ai_reasoning'],
                    model_version=result.get('model_version', "v1.0.0")
                )
                db.add(prediction)

            
            await db.commit()
            await db.refresh(prediction)
            logger.info(f"✅ Predicción persistida para match_id={match_id}")
            return prediction
            
        except Exception as e:
            await db.rollback()
            logger.error(f"❌ Error en PredictionService para match_id={match_id}: {e}")
            return None

    async def predict_upcoming_matches(self, db: AsyncSession, limit: int = 20) -> int:
        """
        Genera predicciones para los próximos partidos que no tengan una aún.
        """
        # Buscar partidos 'not_started' que no tienen predicción
        stmt = (
            select(Match)
            .where(Match.status == 'not_started')
            .order_by(Match.scheduled_at.asc())
            .limit(limit)
        )
        res = await db.execute(stmt)
        matches = res.scalars().all()
        
        count = 0
        for match in matches:
            # Comprobar si ya tiene predicción (evitar duplicados en loop)
            check_stmt = select(Prediction).where(Prediction.match_id == match.id)
            check_res = await db.execute(check_stmt)
            if check_res.scalar_one_or_none():
                continue
                
            p = await self.predict_match(db, match.id)
            if p: count += 1
            
        return count
