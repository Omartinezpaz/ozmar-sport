from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.models.prediction import Prediction
from app.models.match import Match
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Literal
import json
import logging
import statistics

logger = logging.getLogger(__name__)

class UserAnalyticsService:
    """Servicio para cálculo de métricas avanzadas de usuario"""
    
    def __init__(self, db: Session, redis_client=None):
        self.db = db
        self.redis = redis_client
    
    async def get_user_performance_metrics(
        self, 
        user_id: int, 
        period: Literal['week', 'month', 'quarter', 'all'] = 'month',
        league: Optional[str] = None
    ) -> Dict:
        """Calcula métricas clave de rendimiento del usuario"""
        from sqlalchemy import select
        
        cache_key = f"analytics:user:{user_id}:{period}:{league or 'all'}"
        
        if self.redis and period != 'week':
            cached = self.redis.get(cache_key)
            if cached:
                return json.loads(cached)
        
        cutoff = self._get_period_cutoff(period)
        
        # Query base filtrada con select()
        stmt = select(Prediction, Match).join(
            Match, Prediction.match_id == Match.id
        ).filter(
            Prediction.user_id == user_id,
            Prediction.created_at >= cutoff,
            Match.status == 'finished'
        )
        
        if league:
            # Nota: Asegurarse de que Match tenga league_name o usar competition relationship
            # Por ahora usamos Match.competition.name si existe, o Match.league_name
            stmt = stmt.filter(Match.league_name == league)
        
        result = await self.db.execute(stmt)
        results = result.all()
        
        if not results:
            return self._empty_metrics(period, league)
        
        # Calcular métricas
        total_picks = len(results)
        wins = sum(1 for p, m in results if p.is_correct)
        win_rate = (wins / total_picks * 100) if total_picks > 0 else 0
        
        # ROI: (odds - 1) si gana, -1 si pierde
        profits = [(float(p.odds_taken or 2.0) - 1) if p.is_correct else -1 for p, _ in results]
        roi = (sum(profits) / total_picks * 100) if total_picks > 0 else 0
        
        # EV promedio
        ev_values = [float(p.ev_value) for p, _ in results if p.ev_value is not None]
        avg_ev = statistics.mean(ev_values) if ev_values else 0
        
        # Racha actual (streak)
        current_streak = self._calculate_current_streak(results)
        
        metrics = {
            'period': period,
            'league': league,
            'total_picks': total_picks,
            'wins': wins,
            'losses': total_picks - wins,
            'win_rate': round(win_rate, 1),
            'roi': round(roi, 1),
            'avg_ev': round(avg_ev, 1),
            'current_streak': current_streak,
            'sharpe_ratio': self._calculate_sharpe(profits),
            'max_drawdown': self._calculate_max_drawdown(profits),
            'calculated_at': datetime.now(timezone.utc).isoformat()
        }
        
        if self.redis:
            ttl = 300 if period == 'week' else 1800
            self.redis.setex(cache_key, ttl, json.dumps(metrics))
        
        return metrics

    def _get_period_cutoff(self, period: str) -> datetime:
        now = datetime.now(timezone.utc)
        if period == 'week':
            return now - timedelta(days=7)
        elif period == 'month':
            return now - timedelta(days=30)
        elif period == 'quarter':
            return now - timedelta(days=90)
        return now - timedelta(days=365)

    def _calculate_current_streak(self, results) -> int:
        # Ordenar por fecha descendente
        sorted_results = sorted(results, key=lambda x: x[0].created_at, reverse=True)
        streak = 0
        for p, _ in sorted_results:
            if p.is_correct:
                streak += 1
            else:
                break
        return streak

    def _calculate_sharpe(self, profits: List[float], risk_free_rate: float = 0.02) -> Optional[float]:
        if len(profits) < 2: return None
        std_dev = statistics.stdev(profits)
        if std_dev == 0: return None
        return round(((statistics.mean(profits) - risk_free_rate) / std_dev) * (250 ** 0.5), 2)

    def _calculate_max_drawdown(self, profits: List[float]) -> Optional[float]:
        if not profits: return None
        cumulative = 0
        peak = 0
        max_dd = 0
        for p in profits:
            cumulative += p
            peak = max(peak, cumulative)
            drawdown = peak - cumulative
            max_dd = max(max_dd, drawdown)
        return round(max_dd, 2)

    def _empty_metrics(self, period: str, league: Optional[str]) -> Dict:
        return {
            'period': period, 'league': league, 'total_picks': 0, 'wins': 0,
            'win_rate': 0, 'roi': 0, 'avg_ev': 0, 'current_streak': 0,
            'calculated_at': datetime.now(timezone.utc).isoformat()
        }

    async def get_goal_timing_analysis(self, team_id: int, days: int = 90) -> Dict:
        """
        Analiza el timing de goles anotados y recibidos para un equipo.
        """
        from sqlalchemy import text
        
        query = text("""
            WITH time_buckets AS (
                SELECT generate_series(0, 90, 15) AS bucket_start
            ),
            goal_stats AS (
                SELECT 
                    CASE 
                        WHEN minute BETWEEN 0 AND 15 THEN 0
                        WHEN minute BETWEEN 16 AND 30 THEN 15
                        WHEN minute BETWEEN 31 AND 45 THEN 30
                        WHEN minute BETWEEN 46 AND 60 THEN 45
                        WHEN minute BETWEEN 61 AND 75 THEN 60
                        ELSE 75
                    END as b_start,
                    COUNT(*) FILTER (WHERE NOT is_conceded) as goals_scored,
                    COUNT(*) FILTER (WHERE is_conceded) as goals_conceded
                FROM goal_events
                WHERE team_id = :team_id
                  AND created_at >= CURRENT_DATE - (INTERVAL '1 day' * :days)
                GROUP BY b_start
            )
            SELECT 
                tb.bucket_start,
                COALESCE(gs.goals_scored, 0) as scored,
                COALESCE(gs.goals_conceded, 0) as conceded
            FROM time_buckets tb
            LEFT JOIN goal_stats gs ON tb.bucket_start = gs.b_start
            ORDER BY tb.bucket_start;
        """)
        
        result = await self.db.execute(query, {"team_id": team_id, "days": days})
        rows = result.fetchall()
        
        distribution = []
        total_conceded = 0
        for row in rows:
            bucket_end = row.bucket_start + 15
            bucket_label = f"{row.bucket_start}-{bucket_end}'"
            if row.bucket_start == 75:
                bucket_label = "76-90+'"
                
            distribution.append({
                "time_bucket": bucket_label,
                "scored": int(row.scored),
                "conceded": int(row.conceded)
            })
            total_conceded += row.conceded
            
        # Calcular porcentajes e insights
        for item in distribution:
            item["conceded_percentage"] = round((item["conceded"] / total_conceded * 100), 1) if total_conceded > 0 else 0
            
        insight = self._generate_timing_insight(distribution)
        
        return {
            "team_id": team_id,
            "total_conceded": total_conceded,
            "distribution": distribution,
            "vulnerability_insight": insight
        }

    def _generate_timing_insight(self, distribution: List[Dict]) -> str:
        if not distribution: return "Sin datos suficientes para análisis."
        
        # Encontrar el bucket con más goles recibidos
        max_conceded = max(distribution, key=lambda x: x["conceded"])
        if max_conceded["conceded"] == 0:
            return "Excelente desempeño defensivo en todos los tramos."
            
        if max_conceded["time_bucket"] in ["76-90+'", "61-75'"]:
            return f"El equipo muestra fatiga crítica al final del partido, concediendo el {max_conceded['conceded_percentage']}% de sus goles en el tramo {max_conceded['time_bucket']}."
        elif max_conceded["time_bucket"] in ["0-15'", "16-30'"]:
            return f"Vulnerabilidad temprana detectada: el equipo suele entrar desconcentrado, recibiendo la mayoría de goles en los primeros 30 minutos."
        else:
            return f"Inestabilidad detectada en el tramo central ({max_conceded['time_bucket']})."

    async def get_roi_time_series(self, user_id: int, days: int = 30) -> List[Dict]:
        """
        Calcula la serie temporal de ROI para los gráficos del frontend.
        """
        from sqlalchemy import text
        
        query = text("""
            SELECT 
                DATE(m.scheduled_at) as day,
                COUNT(*) as total_picks,
                COUNT(CASE WHEN p.is_correct = true THEN 1 END) as wins,
                SUM(CASE WHEN p.is_correct = true THEN p.odds_taken - 1 ELSE -1 END) as daily_profit,
                AVG(p.confidence_score) as avg_confidence
            FROM predictions p
            JOIN matches m ON p.match_id = m.id
            WHERE p.user_id = :user_id
              AND m.status = 'finished'
              AND m.scheduled_at >= CURRENT_DATE - (INTERVAL '1 day' * :days)
            GROUP BY day
            ORDER BY day;
        """)
        
        result = await self.db.execute(query, {"user_id": user_id, "days": days})
        rows = result.fetchall()
        
        cumulative_roi = 0
        total_picks_acc = 0
        time_series = []
        
        for row in rows:
            total_picks_acc += row.total_picks
            cumulative_roi += row.daily_profit
            
            time_series.append({
                "date": row.day.isoformat(),
                "daily_profit": round(float(row.daily_profit), 2),
                "roi": round(float(cumulative_roi), 2),
                "picks": row.total_picks,
                "accuracy": round((row.wins / row.total_picks * 100), 1) if row.total_picks > 0 else 0,
                "ev": round(float(row.avg_confidence or 0), 1)
            })
            
        return time_series
