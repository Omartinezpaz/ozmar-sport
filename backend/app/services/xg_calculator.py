"""Servicio de cálculo de Expected Goals (xG) basado en eventos"""
import logging
from typing import List, Dict

logger = logging.getLogger(__name__)

class XGCalculator:
    # Coeficientes base simplificados para modelo xG (v0.1)
    # En un modelo real estos vendrían de una regresión logística entrenada con miles de datos
    BASE_VALS = {
        "header": 0.5,     # El cabezazo reduce la probabilidad
        "foot": 1.0,       # Con el pie es estándar
        "six_yard": 0.45,  # Muy alta prob en área chica
        "penalty_area": 0.15,
        "outside_box": 0.03,
        "penalty_kick": 0.77,
        "fast_break": 1.2, # Multiplicador por contraataque
        "big_chance": 1.5  # Multiplicador por ocasión clara
    }

    @classmethod
    def calculate_shot_xg(cls, shot_event: Dict) -> float:
        """
        Calcula el xG de un disparo individual basado en sus características.
        """
        # xG Base por zona
        zone = shot_event.get("zone", "penalty_area")
        xg = cls.BASE_VALS.get(zone, 0.1)
        
        # Ajuste por parte del cuerpo
        body_part = shot_event.get("body_part", "foot")
        if body_part == "header":
            xg *= cls.BASE_VALS["header"]
            
        # Ajuste por tipo de situación
        if shot_event.get("is_penalty"):
            return cls.BASE_VALS["penalty_kick"]
            
        if shot_event.get("is_fast_break"):
            xg *= cls.BASE_VALS["fast_break"]
            
        if shot_event.get("is_big_chance"):
            xg *= cls.BASE_VALS["big_chance"]
            
        # Clipping para asegurar rango [0, 1]
        return min(max(xg, 0.01), 0.99)

    @classmethod
    async def process_match_events(cls, events: List[Dict]) -> Dict:
        """
        Agrega los xG de todos los disparos de un partido para obtener el total por equipo.
        """
        xg_home = 0.0
        xg_away = 0.0
        shots_home = 0
        shots_away = 0
        
        for event in events:
            if event.get("type") == "shot":
                val = cls.calculate_shot_xg(event)
                if event.get("is_home"):
                    xg_home += val
                    shots_home += 1
                else:
                    xg_away += val
                    shots_away += 1
                    
        return {
            "total_xg_home": round(xg_home, 2),
            "total_xg_away": round(xg_away, 2),
            "shots_count_home": shots_home,
            "shots_count_away": shots_away,
            "xg_per_shot_home": round(xg_home / shots_home, 3) if shots_home > 0 else 0,
            "xg_per_shot_away": round(xg_away / shots_away, 3) if shots_away > 0 else 0
        }
