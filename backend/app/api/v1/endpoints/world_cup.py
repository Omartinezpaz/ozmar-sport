from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional

from app.database import get_db
from app.models.user import User
from app.models.world_cup import WorldCupUserBracket, WorldCupPrediction
from app.models.match import Match
from app.core.security import get_current_active_user

router = APIRouter(prefix="/world-cup", tags=["World Cup Global"])

@router.post("/sync")
async def sync_global_bracket(
    payload: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Guarda el estado global del bracket del usuario (grupos, terceros, eliminatorias)"""
    match_predictions = payload.get("match_predictions", [])
    group_predictions = payload.get("group_predictions", [])
    best_thirds = payload.get("best_thirds", [])
    
    # 1. Guardar estado estructural en WorldCupUserBracket
    stmt = select(WorldCupUserBracket).where(WorldCupUserBracket.user_id == current_user.id)
    result = await db.execute(stmt)
    bracket = result.scalar_one_or_none()
    
    bracket_data = {
        "group_predictions": group_predictions,
        "best_thirds": best_thirds,
        "match_predictions": match_predictions # Persistencia completa del estado UI
    }
    
    if bracket:
        bracket.bracket_data = bracket_data
        bracket.updated_at = func.now()
    else:
        bracket = WorldCupUserBracket(
            user_id=current_user.id,
            bracket_data=bracket_data
        )
        db.add(bracket)
    
    # 2. Sincronizar predicciones individuales de partidos (WorldCupPrediction)
    # Solo para partidos que tengan un ID real en la DB
    saved_count = 0
    for pred in match_predictions:
        match_id_ext = pred.get("match_id")
        
        # Intentar encontrar el partido real
        stmt_m = select(Match.id).where(Match.external_id == str(match_id_ext))
        res_m = await db.execute(stmt_m)
        real_match_id = res_m.scalar_one_or_none()
        
        if not real_match_id:
            continue
            
        # Upsert de predicción
        stmt_p = select(WorldCupPrediction).where(
            WorldCupPrediction.user_id == current_user.id,
            WorldCupPrediction.match_id == real_match_id
        )
        res_p = await db.execute(stmt_p)
        existing_pred = res_p.scalar_one_or_none()
        
        if existing_pred:
            existing_pred.home_score = pred.get("home_score")
            existing_pred.away_score = pred.get("away_score")
            existing_pred.penalty_winner_id = pred.get("penalty_winner_id")
            existing_pred.updated_at = func.now()
        else:
            new_pred = WorldCupPrediction(
                user_id=current_user.id,
                match_id=real_match_id,
                home_score=pred.get("home_score"),
                away_score=pred.get("away_score"),
                penalty_winner_id=pred.get("penalty_winner_id"),
                points=0,
                is_settled=False
            )
            db.add(new_pred)
        saved_count += 1

    await db.commit()
    
    return {
        "status": "success",
        "message": "Bracket global sincronizado correctamente",
        "data": {
            "saved_matches": saved_count,
            "updated_at": bracket.updated_at if bracket else None
        }
    }

@router.get("/me")
async def get_my_global_bracket(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retorna el estado global del bracket del usuario"""
    stmt = select(WorldCupUserBracket).where(WorldCupUserBracket.user_id == current_user.id)
    result = await db.execute(stmt)
    bracket = result.scalar_one_or_none()
    
    if not bracket:
        return {"status": "success", "data": None}
        
    # Obtener predicciones de partidos para asegurar que están sincronizadas
    stmt_p = (
        select(WorldCupPrediction, Match.external_id)
        .join(Match, Match.id == WorldCupPrediction.match_id)
        .where(WorldCupPrediction.user_id == current_user.id)
    )
    res_p = await db.execute(stmt_p)
    
    predictions_map = {}
    for pred, ext_id in res_p.all():
        predictions_map[ext_id or str(pred.match_id)] = {
            "match_id": ext_id or str(pred.match_id),
            "home_score": pred.home_score,
            "away_score": pred.away_score,
            "penalty_winner_id": pred.penalty_winner_id,
            "is_submitted": True
        }
        
    # Combinar con los datos guardados en el JSON del bracket (para partidos hipotéticos no en Match table)
    full_data = bracket.bracket_data or {}
    match_preds = full_data.get("match_predictions", [])
    
    # Actualizar con los datos reales de la DB si existen
    for i, mp in enumerate(match_preds):
        mid = mp.get("match_id")
        if mid in predictions_map:
            match_preds[i] = predictions_map[mid]
            
    return {
        "status": "success",
        "data": {
            "bracket_data": full_data,
            "updated_at": bracket.updated_at
        }
    }
