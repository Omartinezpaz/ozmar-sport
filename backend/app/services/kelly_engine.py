import logging

logger = logging.getLogger(__name__)

class KellyStakeCalculator:
    """
    Motor de cálculo para el Criterio de Kelly con fraccionamiento.
    Ayuda a determinar el tamaño óptimo de la apuesta para maximizar el crecimiento logarítmico del bankroll.
    """
    
    FRACTION_MAP = {
        'conservative_25': 0.25,
        'moderate_50': 0.50,
        'aggressive_75': 0.75,
        'full_100': 1.00
    }
    
    @classmethod
    def calculate_stake(
        cls, 
        ev: float, 
        odds: float, 
        bankroll: float, 
        strategy: str = 'moderate_50',
        max_stake_pct: float = 5.0,
        min_stake_units: float = 0.1
    ) -> dict:
        """
        Calcula el stake sugerido.
        EV = (p * cuota) - 1
        Kelly Pure: f* = EV / (cuota - 1)
        """
        if ev <= 0 or odds <= 1.0 or bankroll <= 0:
            return {
                "stake_units": 0, 
                "kelly_pct": 0, 
                "message": "Sin valor detectado o bankroll vacío"
            }
            
        # 1. Fracción de Kelly Pura
        # odds - 1 es la ganancia neta (b)
        # f* = (bp - q) / b  => f* = EV / (odds - 1)
        pure_kelly_fraction = ev / (odds - 1)
        
        # 2. Aplicar fraccionamiento (Kelly Fraccionario para reducir varianza)
        fraction_multiplier = cls.FRACTION_MAP.get(strategy, 0.50)
        adjusted_fraction = pure_kelly_fraction * fraction_multiplier
        
        # 3. Convertir a unidades de bankroll
        suggested_stake = bankroll * adjusted_fraction
        
        # 4. Aplicar límites de seguridad
        max_allowed_stake = bankroll * (max_stake_pct / 100)
        final_stake = min(suggested_stake, max_allowed_stake)
        
        # Asegurar mínimo
        if final_stake < min_stake_units and final_stake > 0:
            # Si el bankroll es muy pequeño, respetamos el mínimo solo si hay algo de stake
            final_stake = min_stake_units if bankroll >= min_stake_units else bankroll
            
        return {
            "stake_units": round(float(final_stake), 2),
            "stake_pct": round(float((final_stake / bankroll) * 100), 2),
            "kelly_pct_pure": round(float(pure_kelly_fraction * 100), 2),
            "kelly_pct_adjusted": round(float(adjusted_fraction * 100), 2),
            "strategy": strategy,
            "ev_percentage": round(ev * 100, 2)
        }
