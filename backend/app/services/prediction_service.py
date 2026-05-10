# backend/app/services/prediction_service.py
import logging
import asyncio
import gc
import psutil
from datetime import datetime
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.prediction import Prediction
from app.models.match import Match
from app.ai.pipeline import PredictionPipeline

logger = logging.getLogger(__name__)

class PredictionService:
    async def predict_match(self, db: AsyncSession, match_id: int, include_narrative: bool = True) -> Optional[Prediction]:
        """
        Genera una predicción usando el motor de IA y la persiste en la DB.
        """
        try:
            # 1. Ejecutar Pipeline de IA
            pipeline = PredictionPipeline(db)
            result = await pipeline.generate(match_id, include_narrative=include_narrative)
            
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

    def _calculate_days_rest(self, current: datetime, last: datetime | None) -> float:
        """Calcula días de descanso entre partidos."""
        if not last or not current:
            return 7.0 # Valor por defecto (una semana)
        delta = current - last
        return max(0.0, round(delta.total_seconds() / 86400, 1))

    def _extract_injuries(self, match: Match, is_home: bool) -> int:
        """Intenta extraer el número de lesionados del raw_data."""
        if not match.raw_data:
            return 0
        
        # Estructura común en Livescore API o similares
        key = 'home_injuries' if is_home else 'away_injuries'
        injuries = match.raw_data.get(key)
        
        if isinstance(injuries, list):
            return len(injuries)
        if isinstance(injuries, int):
            return injuries
            
        # Fallback: buscar en lineups si hay 'unavailable'
        lineup_key = 'home_lineup' if is_home else 'away_lineup'
        lineup = match.raw_data.get(lineup_key, {})
        if isinstance(lineup, dict):
            absents = lineup.get('absents', [])
            return len(absents) if isinstance(absents, list) else 0
            
        return 0

    def _detect_derby(self, match: Match) -> bool:
        """Detección básica de Derbies por rivalidades conocidas o cercanía."""
        rivalries = {
            ('Real Madrid', 'Barcelona'), ('Real Madrid', 'Atlético Madrid'),
            ('Manchester City', 'Manchester United'), ('Liverpool', 'Everton'),
            ('Arsenal', 'Tottenham'), ('AC Milan', 'Inter Milan'),
            ('Lazio', 'Roma'), ('Boca Juniors', 'River Plate'),
            ('Celtic', 'Rangers'), ('Benfica', 'Sporting CP')
        }
        
        home = match.home_team.name if match.home_team else ""
        away = match.away_team.name if match.away_team else ""
        
        if (home, away) in rivalries or (away, home) in rivalries:
            return True
            
        # Heurística: mismo nombre de ciudad/región en el equipo
        keywords = ['London', 'Manchester', 'Madrid', 'Sevilla', 'Lisboa', 'Roma']
        for kw in keywords:
            if kw in home and kw in away:
                return True
                
    async def predict_upcoming_matches(self, db: AsyncSession, limit: int = 10) -> int:
        """
        Genera predicciones para los próximos partidos que no tengan una aún.
        """
        # Buscar partidos 'not_started' que no tienen predicción
        stmt = (
            select(Match)
            .outerjoin(Prediction, Match.id == Prediction.match_id)
            .where(
                Match.status.in_(['not_started', 'scheduled']),
                Prediction.id == None
            )
            .order_by(Match.scheduled_at.asc())
            .limit(limit)
        )
        res = await db.execute(stmt)
        matches = res.scalars().all()
        
        # Chequeo de Salud Inicial
        try:
            import psutil
            mem_start = psutil.virtual_memory().percent
        except ImportError:
            logger.warning("⚠️ psutil no está disponible. Saltando chequeo de memoria.")
            mem_start = 0.0

        if mem_start > 85.0:
            logger.warning(f"❌ Abortando lote de predicciones: Memoria Crítica ({mem_start}%)")
            gc.collect()
            return 0
        
        if not matches:
            return 0

        logger.info(f"📊 Procesando lote de {len(matches)} partidos (Modo Ultra-Light).")
        
        # Inicializar pipeline
        pipeline = PredictionPipeline(db)
        count = 0
        
        for i, match in enumerate(matches):
            try:
                # Chequeo por partido
                try:
                    import psutil
                    current_mem = psutil.virtual_memory().percent
                    if current_mem > 90.0:
                        logger.error(f"🛑 Memoria al límite ({current_mem}%). Deteniendo lote prematuramente.")
                        break
                    if current_mem > 80.0:
                        logger.warning(f"⚠️ Memoria elevada ({current_mem}%). Pausa de enfriamiento...")
                        await asyncio.sleep(2.0)
                        gc.collect()
                except ImportError:
                    pass

                # 1. Ejecutar predicción SIN narrativa (Ahorro de 95% CPU/RAM)
                result = await pipeline.generate(match.id, include_narrative=False)
                
                # 2. Persistir
                prediction = Prediction(
                    match_id=match.id,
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
                    ai_reasoning=None,
                    model_version=result.get('model_version', "v3.1.1-ultra-light")
                )
                db.add(prediction)
                
                # Commit cada 2 partidos
                if (i + 1) % 2 == 0:
                    await db.commit()
                
                count += 1
                
                # Respiro mínimo
                await asyncio.sleep(0.3)
                
                # Limpieza por partido
                db.expunge_all()
                del result
                
                # Re-inicializar pipeline cada 5 partidos para limpiar estado interno
                if (i + 1) % 5 == 0:
                    pipeline = PredictionPipeline(db)
                    gc.collect()
                
                # GC cada 4 partidos o si la memoria sube
                if (i + 1) % 4 == 0:
                    gc.collect()
                
            except Exception as e:
                await db.rollback()
                logger.error(f"❌ Error procesando match_id={match.id}: {e}")
                continue
        
        # Commit final
        await db.commit()
        gc.collect()
        return count
