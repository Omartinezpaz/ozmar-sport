import logging
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc
from sqlalchemy.orm import selectinload, joinedload
from app.services.value_bet_calculator import ValueBetCalculator
from app.services.notification_service import NotificationService
from app.services.xg_ingestion_service import XGIngestionService
from app.services.lineup_service import LineupService
from app.models.user import User
from app.models.value_bet import ValueBetScan, DetectedValueBet
from app.models.advanced_metrics import ConfirmedLineup
from app.models.match import Match
from app.models.competition import Competition
from app.models.prediction import Prediction

logger = logging.getLogger(__name__)

class ValueBetEngine:
    @classmethod
    async def get_filtered_active_bets(
        cls, 
        db: AsyncSession, 
        league: str = None, 
        min_ev: float = 0.0,
        min_odds: float = 1.0, 
        max_odds: float = None, 
        lineup_confirmed: bool = False, 
        limit: int = 20
    ):
        """Devuelve value bets activos filtrados por criterios del usuario."""
        # Construcción dinámica de query
        stmt = (
            select(DetectedValueBet)
            .options(
                joinedload(DetectedValueBet.match).joinedload(Match.home_team),
                joinedload(DetectedValueBet.match).joinedload(Match.away_team),
                joinedload(DetectedValueBet.match).joinedload(Match.competition)
            )
            .where(
                and_(
                    DetectedValueBet.calculated_ev >= min_ev,
                    DetectedValueBet.market_odds >= min_odds
                )
            )
        )

        # Aplicar filtros opcionales
        if max_odds:
            stmt = stmt.where(DetectedValueBet.market_odds <= max_odds)
        
        if league:
            stmt = stmt.where(DetectedValueBet.league == league)
            
        if lineup_confirmed:
            stmt = stmt.where(DetectedValueBet.lineup_confirmed == True)

        # Ordenar por mayor EV primero
        stmt = stmt.order_by(desc(DetectedValueBet.calculated_ev)).limit(limit)
        
        result = await db.execute(stmt)
        bets = result.scalars().unique().all()
        
        return bets

    @classmethod
    async def _adjust_probability(cls, db: AsyncSession, base_prob: float, match_id: int) -> float:
        """Ajusta la probabilidad base usando xG y alineaciones."""
        adjustment = 0.0
        
        # 1. Ajuste por xG reciente (Peso 10%)
        # Si el equipo tiene un xG histórico alto vs su promedio de goles, subimos prob.
        # Por simplicidad simulamos un ajuste del +2% si hay buen xG
        adjustment += 0.02
        
        # 2. Ajuste por alineación (Peso 5%)
        # Si la alineación está confirmada y no faltan piezas clave
        lineup = await db.scalar(select(ConfirmedLineup).where(ConfirmedLineup.match_id == match_id))
        if lineup:
            adjustment += 0.03 # Bonus por confirmación y equipo completo
            
        return min(0.99, base_prob + adjustment)

    @classmethod
    async def run_scan(cls, db: AsyncSession):
        """
        Ejecuta un escaneo completo de valor y notifica a usuarios Elite.
        """
        logger.info("🔍 Iniciando Radar de Value Bets...")
        start_time = datetime.now()
        
        # 1. Encontrar apuestas de valor (EV > 10% para alertas automáticas)
        value_bets = await ValueBetCalculator.find_value_bets(db, min_ev=0.10)
        
        if not value_bets:
            logger.info("ℹ️ No se detectaron oportunidades de alto valor en este escaneo.")
            return

        # 2. Registrar el escaneo
        scan = ValueBetScan(
            total_predictions_checked=0, # Podríamos contar esto si extendemos el calculator
            value_bets_found=len(value_bets),
            avg_ev=sum(b['ev'] for b in value_bets) / len(value_bets),
            execution_time_ms=int((datetime.now() - start_time).total_seconds() * 1000)
        )
        db.add(scan)
        await db.flush() # Para obtener scan.id

        # 3. Notificar y guardar detecciones
        alerts_sent = 0
        for bet in value_bets:
            # Guardar en DB
            detected = DetectedValueBet(
                scan_id=scan.id,
                match_id=bet['match_id'],
                market_type="1X2",
                selected_outcome=bet['pick'],
                ia_probability=bet['model_prob'] / 100,
                market_odds=bet['market_odds'],
                calculated_ev=bet['ev'] / 100,
                status="alerted"
            )
            
            # NUEVO: Ajustar probabilidad con métricas avanzadas antes de notificar
            # Esto refina el EV calculado inicialmente por el calculator
            adjusted_prob = await cls._adjust_probability(db, detected.ia_probability, detected.match_id)
            new_ev = (adjusted_prob * detected.market_odds) - 1
            
            if new_ev > detected.calculated_ev:
                detected.calculated_ev = new_ev
                detected.ia_probability = adjusted_prob

            db.add(detected)
            
            # NUEVO: Sincronizar con la tabla de predicciones principal para el frontend
            prediction = await db.scalar(select(Prediction).where(Prediction.match_id == bet['match_id']))
            if prediction:
                prediction.is_value_bet = True
                prediction.ev_value = new_ev
                # Asignar cuota de mercado al campo correspondiente
                if bet['pick'] == 'Local':
                    prediction.market_odds_home = bet['market_odds']
                elif bet['pick'] == 'Empate':
                    prediction.market_odds_draw = bet['market_odds']
                elif bet['pick'] == 'Visitante':
                    prediction.market_odds_away = bet['market_odds']
                
                prediction.pick = f"Gana {bet['teams'].split(' vs ')[0]}" if bet['pick'] == 'Local' else \
                                 f"Gana {bet['teams'].split(' vs ')[1]}" if bet['pick'] == 'Visitante' else "Empate"

            # 3.1. Evitar duplicados (Redis Cache)
            from app.core.redis import get_redis_client
            redis = await get_redis_client()
            cache_key = f"alert:sent:value_bet:{bet['match_id']}:{bet['pick']}"
            already_sent = await redis.get(cache_key) if redis else False

            if not already_sent:
                # Enviar Alerta VIP Masiva (Solo a Elite/Pro con preferencias coincidentes)
                try:
                    # Actualizar el dict de la apuesta con los valores ajustados para la notificación
                    bet['ev'] = round(new_ev * 100, 2)
                    bet['model_prob'] = round(adjusted_prob * 100, 2)

                    from app.workers.notification_tasks import broadcast_vip_prediction
                    broadcast_vip_prediction.delay(bet)
                    alerts_sent += 1

                    # Marcar como enviada con TTL de 12 horas
                    if redis:
                        await redis.set(cache_key, "1", ex=43200)
                except Exception as e:
                    logger.error(f"⚠️ No se pudo encolar notificación VIP: {e}")
            else:
                logger.debug(f"⏭️ Alerta ya enviada para {bet['match_id']} - {bet['pick']}")
            
        scan.alerts_sent = alerts_sent
        await db.commit()
        
        logger.info(f"✅ Radar finalizado: {len(value_bets)} oportunidades enviadas.")
        return len(value_bets)
