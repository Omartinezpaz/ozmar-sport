# backend/app/services/world_cup_scoring.py
"""Servicio especializado en el cálculo de puntos para el Mundial 2026"""

def calculate_prediction_points(actual_home: int, actual_away: int, pred_home: int, pred_away: int) -> int:
    """
    Algoritmo oficial de puntuación Ozmar Sport - Mundial 2026:
    - Marcador Exacto: 5 pts (ej: pred 2-1, real 2-1)
    - Diferencia de Goles Correcta: 4 pts (ej: pred 1-0, real 2-1; pred 1-1, real 2-2)
    - Resultado Correcto (1X2): 3 pts (ej: pred 1-0, real 3-1)
    - Fallo Total: 0 pts
    """
    
    # 1. Marcador Exacto
    if actual_home == pred_home and actual_away == pred_away:
        return 5
        
    # 2. Resultado Correcto (1X2)
    actual_res = "1" if actual_home > actual_away else "2" if actual_home < actual_away else "X"
    pred_res = "1" if pred_home > pred_away else "2" if pred_home < pred_away else "X"
    
    if actual_res == pred_res:
        # 3. Diferencia de Goles Correcta (Solo si el resultado es el mismo)
        if (actual_home - actual_away) == (pred_home - pred_away):
            return 4
        return 3
        
    return 0

def calculate_tiebreaker_score(predictions: list, match_results: dict) -> float:
    """
    Calcula el error acumulado para el desempate (Menor es mejor).
    predictions: Lista de objetos WorldCupPrediction o dicts
    match_results: Diccionario {match_id: {"home": X, "away": Y}}
    """
    total_error = 0.0
    settled_count = 0
    
    for pred in predictions:
        # Extraer datos dinámicamente si es objeto o dict
        m_id = getattr(pred, 'match_id', None) or pred.get('match_id')
        p_home = getattr(pred, 'home_score', None) if hasattr(pred, 'home_score') else pred.get('home_score')
        p_away = getattr(pred, 'away_score', None) if hasattr(pred, 'away_score') else pred.get('away_score')
        points = getattr(pred, 'points', 0) if hasattr(pred, 'points') else pred.get('points', 0)
        
        actual = match_results.get(m_id)
        if not actual or points == 0:
            continue
            
        # Error absoluto en la predicción de goles (solo si acertó el resultado)
        error = abs(p_home - actual["home"]) + abs(p_away - actual["away"])
        total_error += error
        settled_count += 1
        
    # Retornar promedio de error para normalizar
    if settled_count == 0: return 0.0
    return round(total_error / settled_count, 2)
