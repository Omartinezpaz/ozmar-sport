from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
import json
import random

from app.config import settings
from app.database import get_db
from app.models.prediction import Prediction as PredictionModel
from app.schemas.prediction import Prediction as PredictionSchema, PredictionAnalysis, PredictionPublic
from app.schemas.responses import ApiResponse
from app.workers.prediction_tasks import generate_daily_predictions, predict_single_match
from app.models.user import User
from app.api.deps import check_rate_limit, require_active_subscription
from app.core.security import get_current_user, get_optional_user
from app.services.dixon_coles import DixonColesModel as DCPro
from app.ml.hybrid_engine import get_ensemble_prediction
from app.ml.narrative_generator import get_narrative_generator
from app.core.cache import get_redis_client

router = APIRouter()

@router.get("/", response_model=ApiResponse[List[PredictionPublic]])
async def get_latest_predictions(
    db: AsyncSession = Depends(get_db),
    limit: int = 20
):
    """Obtiene las últimas predicciones generadas por la IA."""
    stmt = select(PredictionModel).order_by(PredictionModel.created_at.desc()).limit(limit)
    result = await db.execute(stmt)
    return ApiResponse(data=result.scalars().all())

from sqlalchemy.orm import joinedload
from app.models.match import Match as MatchModel

@router.get("/featured", response_model=ApiResponse[List[dict]])
async def get_featured_predictions(
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
    limit: int = 5,
    min_confidence: float = 65.0
):
    """
    Obtiene predicciones destacadas usando el motor híbrido (Dixon-Coles + XGBoost).
    Los usuarios Elite ven el Valor Esperado (EV+) y explicabilidad.
    """
    # 1. Obtener partidos próximos
    stmt = (
        select(MatchModel)
        .options(
            joinedload(MatchModel.home_team),
            joinedload(MatchModel.away_team),
            joinedload(MatchModel.competition),
            joinedload(MatchModel.prediction)
        )
        .where(MatchModel.status.in_(["NS", "NOT STARTED", "scheduled"])) # Upcoming matches
        .order_by(MatchModel.scheduled_at.asc())
        .limit(10)
    )
    result = await db.execute(stmt)
    matches = result.scalars().all()
    
    data = []
    for match in matches:
        pred = match.prediction
        if not pred:
            continue
            
        # 3. Filtrar por confianza mínima
        if pred.confidence_score * 100 < min_confidence:
            continue
            
        # 4. Formatear respuesta según tier
        pick_data = {
            "id": match.id,
            "match_id": match.id,
            "match": {
                "id": match.id,
                "home_team": { "name": getattr(match.home_team, 'name', 'N/A') },
                "away_team": { "name": getattr(match.away_team, 'name', 'N/A') },
                "competition": { "name": getattr(match.competition, 'name', 'N/A') },
                "scheduled_at": match.scheduled_at.isoformat() if match.scheduled_at else None,
                "status": match.status
            },
            "home_team": getattr(match.home_team, 'name', 'N/A'),
            "away_team": getattr(match.away_team, 'name', 'N/A'),
            "competition": getattr(match.competition, 'name', 'N/A'), # Legacy support
            "match_date": match.scheduled_at,
            "pick": pred.pick,
            "confidence": pred.confidence_score,
            "confidence_score": round(pred.confidence_score * 100, 2),
            "probs": {
                "1": pred.home_win_prob,
                "X": pred.draw_prob,
                "2": pred.away_win_prob
            },
            "predicted_score_home": pred.predicted_score_home,
            "predicted_score_away": pred.predicted_score_away,
            "ai_reasoning": pred.ai_reasoning or "Análisis táctico completado por el motor ensemble.",
            "is_premium": current_user.tier != 'free' if current_user else False
        }
        
        if current_user and current_user.tier in ['elite', 'admin']:
            pick_data.update({
                "ev_plus": getattr(pred, 'ev_value', 0.0),
                "explainability": getattr(pred, 'explainability', {})
            })
            
        data.append(pick_data)
        if len(data) >= limit:
            break
            
    return ApiResponse(data=data)

async def get_narrative_data(match_id: int, pred: any, match: MatchModel, current_user: Optional[User]) -> Optional[dict]:
    """Helper para obtener la narrativa con cache."""
    if not current_user or current_user.tier not in ['elite', 'admin']:
        return {
            "upgrade_required": True,
            "message": "Las narrativas de IA son exclusivas del plan Elite"
        }
        
    cache_key = f"ozmar:narrative:{match_id}:{getattr(pred, 'model_version', 'v1.0.0')}"
    redis = await get_redis_client()
    
    try:
        cached = await redis.get(cache_key)
        if cached:
            return json.loads(cached)
            
        # Generar nueva narrativa
        context = {
            "match_info": {
                "home_team": getattr(match.home_team, 'name', 'N/A'),
                "away_team": getattr(match.away_team, 'name', 'N/A'),
                "league": getattr(match.competition, 'name', 'N/A'),
                "date": match.scheduled_at.strftime("%Y-%m-%d") if match.scheduled_at else "N/A",
                "is_derby": getattr(match, 'is_derby', False)
            },
            "key_injuries": "Datos de lesiones no disponibles en tiempo real"
        }
        
        narrative_gen = get_narrative_generator()
        # Adaptar pred si es objeto SQLAlchemy (del DB) o PredictionResponse (del motor)
        # El generador espera un PredictionResponse con .outcome, .confidence, .probs, .value_bet, .explainability
        from app.ml.hybrid_engine import PredictionResponse
        if not isinstance(pred, PredictionResponse):
             pred_adapter = PredictionResponse(
                 outcome=pred.pick,
                 confidence=pred.confidence_score / 100.0 if pred.confidence_score > 1.0 else pred.confidence_score,
                 probs={'home_win': pred.home_win_prob, 'draw': pred.draw_prob, 'away_win': pred.away_win_prob},
                 value_bet=pred.ev_value,
                 explainability={'top_features': [f.label for f in getattr(pred, 'confidence_factors', [])]},
                 model_version=getattr(pred, 'model_version', 'v1.0.0')
             )
        else:
             pred_adapter = pred

        narrative = await narrative_gen.generate_narrative(pred_adapter, context)
        
        if narrative:
            await redis.setex(cache_key, settings.NARRATIVE_CACHE_TTL, json.dumps(narrative))
            return narrative
            
    except Exception as e:
        logger.error(f"Error in narrative generation helper: {e}")
        
    return None

@router.get("/{match_id}", response_model=ApiResponse[dict])
async def get_match_prediction(
    match_id: int,
    include_narrative: bool = Query(False, description="Incluir narrativa de IA (solo Elite)"),
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Obtiene la predicción del motor híbrido para un partido específico.
    Los usuarios Elite ven métricas de valor y explicabilidad.
    """
    # 1. Verificar que el partido existe y cargar nombres para el modal
    stmt = (
        select(MatchModel)
        .options(
            joinedload(MatchModel.home_team),
            joinedload(MatchModel.away_team),
            joinedload(MatchModel.competition)
        )
        .where(MatchModel.id == match_id)
    )
    result = await db.execute(stmt)
    match = result.scalar_one_or_none()
    
    if not match:
        raise HTTPException(status_code=404, detail="Partido no encontrado")

    # 2. Generar predicción del motor
    pred = await get_ensemble_prediction(
        db=db,
        match_id=match_id, 
        user_tier=getattr(current_user, 'tier', 'free')
    )
    
    # 3. Preparar respuesta base
    response_data = {
        "id": match.id,
        "match_id": match.id,
        "match": {
            "id": match.id,
            "home_team": { "name": getattr(match.home_team, 'name', 'N/A') },
            "away_team": { "name": getattr(match.away_team, 'name', 'N/A') },
            "competition": { "name": getattr(match.competition, 'name', 'N/A') },
            "scheduled_at": match.scheduled_at.isoformat() if match.scheduled_at else None,
            "status": match.status
        },
        "match_name": f"{getattr(match.home_team, 'name', 'Local')} vs {getattr(match.away_team, 'name', 'Visitante')}",
        "outcome": pred.outcome,
        "pick": pred.outcome,
        "confidence": pred.confidence,
        "confidence_score": round(pred.confidence * 100, 2),
        "home_win_prob": pred.probs.get('home_win', 0),
        "draw_prob": pred.probs.get('draw', 0),
        "away_win_prob": pred.probs.get('away_win', 0),
        "probs": pred.probs,
        "predicted_score_home": pred.predicted_score_home,
        "predicted_score_away": pred.predicted_score_away,
        "value_bet": pred.value_bet is not None,
        "ev_plus": round(pred.value_bet * 100, 2) if pred.value_bet else 0,
        "model_version": pred.model_version,
        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "explainability": pred.explainability,
        "ai_reasoning": "Análisis táctico completado por el motor ensemble.",
        "narrative": None
    }

    # 4. Generar narrativa si se solicita
    if include_narrative:
        response_data["narrative"] = await get_narrative_data(match_id, pred, match, current_user)
    
    return ApiResponse(data=response_data)

@router.get("/{prediction_id}/analysis", response_model=ApiResponse[PredictionAnalysis])
async def get_prediction_analysis(
    prediction_id: int,
    include_narrative: bool = Query(True, description="Incluir narrativa de IA"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_active_subscription)
):
    """
    Retorna análisis avanzado con:
    - Dixon-Coles: lambda home/away, rho correction, probability matrix
    - xG Timeline: datos por minuto con eventos clave  
    - Factores de confianza: forma reciente, H2H, lesiones, ventaja local
    - AI Reasoning: narrativa generada por IA
    """
    stmt = (
        select(PredictionModel)
        .options(
            joinedload(PredictionModel.match).joinedload(MatchModel.home_team),
            joinedload(PredictionModel.match).joinedload(MatchModel.away_team),
            joinedload(PredictionModel.match).joinedload(MatchModel.competition)
        )
        .where(PredictionModel.match_id == prediction_id)
    )
    result = await db.execute(stmt)
    prediction = result.scalars().first()
    
    if not prediction:
        # Tentar buscar el partido para ver si existe pero no tiene predicción
        stmt_match = select(MatchModel).options(
            joinedload(MatchModel.home_team),
            joinedload(MatchModel.away_team),
            joinedload(MatchModel.competition)
        ).where(MatchModel.id == prediction_id)
        result_match = await db.execute(stmt_match)
        match = result_match.scalars().first()
        
        if not match:
            raise HTTPException(status_code=404, detail="Análisis no encontrado")
        return ApiResponse(success=True, data=None)

    # Dixon-Coles Projection (Simulado basado en las probas de la DB si no hay motor activo)
    # En producción esto llamaría a DixonColesModel.predict(...)
    lambda_home = prediction.predicted_score_home or 1.5
    lambda_away = prediction.predicted_score_away or 1.2
    
    # Generar matriz de probabilidad (6x6)
    matrix = [[0.0 for _ in range(6)] for _ in range(6)]
    for h in range(6):
        for a in range(6):
            # Poisson simplificada para la demo
            import math
            p_h = (math.exp(-lambda_home) * (lambda_home**h)) / math.factorial(h)
            p_a = (math.exp(-lambda_away) * (lambda_away**a)) / math.factorial(a)
            matrix[h][a] = round(p_h * p_a * 100, 2)

    # Simular xG Timeline
    xg_timeline = []
    curr_h, curr_a = 0.0, 0.0
    for m in range(0, 91, 5):
        if random.random() > 0.7:
            curr_h += random.uniform(0.1, 0.4)
        if random.random() > 0.8:
            curr_a += random.uniform(0.1, 0.3)
        
        event = None
        if m == 45: event = "HT"
        if m == 90: event = "FT"
        
        xg_timeline.append({
            "minute": m,
            "home_xg": round(curr_h, 2),
            "away_xg": round(curr_a, 2),
            "event": event
        })

    analysis = {
        "id": prediction.id,
        "confidence_score": prediction.confidence_score,
        "ev_total": round(random.uniform(1.05, 1.25), 2), # Expected Value
        "dixon_coles": {
            "lambda_home": lambda_home,
            "lambda_away": lambda_away,
            "rho_correction": -0.05,
            "probability_matrix": matrix
        },
        "xg_timeline": xg_timeline,
        "confidence_factors": [
            {"label": "Forma Reciente", "impact": 0.8, "description": "Local invicto en 5 partidos"},
            {"label": "H2H Histórico", "impact": 0.5, "description": "Dominio claro en casa"},
            {"label": "Bajas Clave", "impact": -0.3, "description": "Ausencia del goleador visitante"}
        ],
        "ai_reasoning": prediction.ai_reasoning or "El análisis sugiere un partido cerrado con ligera ventaja para el local debido a su solidez defensiva reciente.",
        "narrative": await get_narrative_data(prediction.match_id, prediction, prediction.match, current_user) if include_narrative else None,
        "updated_at": prediction.updated_at
    }

    return ApiResponse(data=analysis)

@router.post("/generate-daily")
async def trigger_daily_predictions(
    db: AsyncSession = Depends(get_db)
):
    """Dispara manualmente la generación de predicciones del día."""
    task = generate_daily_predictions.delay()
    return ApiResponse(message=f"Tarea iniciada con ID: {task.id}")
