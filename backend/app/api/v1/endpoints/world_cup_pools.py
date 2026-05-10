# backend/app/api/v1/endpoints/world_cup_pools.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update
from typing import List, Optional
import uuid

from app.database import get_db
from app.models.user import User
from app.models.world_cup import WorldCupPool, WorldCupPoolMember, WorldCupPrediction
from app.models.match import Match
from app.core.security import get_current_active_user
from app.services.world_cup_service import WorldCupService
from app.services.world_cup_bracket import WorldCupBracketService
from app.schemas.world_cup import WorldCupChampionResponse

router = APIRouter(prefix="/world-cup/pools", tags=["World Cup Pools"])

@router.post("/", response_model=None)
async def create_pool(
    name: str,
    description: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Crea un nuevo pool privado y une al creador como owner"""
    invite_code = str(uuid.uuid4())[:8].upper()
    
    new_pool = WorldCupPool(
        name=name,
        description=description,
        owner_id=current_user.id,
        invite_code=invite_code
    )
    db.add(new_pool)
    await db.flush() # Para obtener el ID
    
    # Unir al creador
    member = WorldCupPoolMember(pool_id=new_pool.id, user_id=current_user.id)
    db.add(member)
    
    await db.commit()
    return {"data": {"id": new_pool.id, "invite_code": invite_code}}

@router.post("/join/{invite_code}")
async def join_pool(
    invite_code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Se une a un pool usando un código de invitación"""
    stmt = select(WorldCupPool).where(WorldCupPool.invite_code == invite_code.upper())
    result = await db.execute(stmt)
    pool = result.scalar_one_or_none()
    
    if not pool:
        raise HTTPException(status_code=404, detail="Código de invitación no válido")
        
    # Verificar si ya es miembro
    stmt_member = select(WorldCupPoolMember).where(
        WorldCupPoolMember.pool_id == pool.id,
        WorldCupPoolMember.user_id == current_user.id
    )
    res_member = await db.execute(stmt_member)
    if res_member.scalar_one_or_none():
        return {"data": {"message": "Ya eres miembro de este pool", "pool_id": pool.id}}
        
    new_member = WorldCupPoolMember(pool_id=pool.id, user_id=current_user.id)
    db.add(new_member)
    await db.commit()
    
    return {"data": {"message": "Te has unido correctamente", "pool_name": pool.name}}

@router.get("/{pool_id}/ranking")
async def get_pool_ranking(
    pool_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retorna el ranking en tiempo real de los miembros de un pool"""
    # Consulta optimizada para ranking
    stmt = (
        select(
            User.username,
            User.id,
            WorldCupPoolMember.total_points,
            WorldCupPoolMember.tiebreaker_error,
            WorldCupPoolMember.joined_at,
            func.count(WorldCupPrediction.id).filter(WorldCupPrediction.points == 5).label("exact_scores"),
            func.count(WorldCupPrediction.id).filter(WorldCupPrediction.points > 0).label("correct_picks")
        )
        .join(WorldCupPoolMember, WorldCupPoolMember.user_id == User.id)
        .outerjoin(WorldCupPrediction, WorldCupPrediction.user_id == User.id)
        .where(WorldCupPoolMember.pool_id == pool_id)
        .group_by(User.id, User.username, WorldCupPoolMember.total_points, WorldCupPoolMember.tiebreaker_error, WorldCupPoolMember.joined_at)
        .order_by(
            WorldCupPoolMember.total_points.desc(), 
            WorldCupPoolMember.tiebreaker_error.asc(),
            WorldCupPoolMember.joined_at.asc()
        )
    )
    
    result = await db.execute(stmt)
    ranking = []
    for idx, row in enumerate(result.all()):
        ranking.append({
            "rank": idx + 1,
            "username": row.username,
            "user_id": row.id,
            "points": row.total_points,
            "tiebreaker_error": row.tiebreaker_error,
            "exact_scores": row.exact_scores,
            "correct_picks": row.correct_picks
        })
        
    return {"data": ranking}

@router.get("/me")
async def get_my_pools(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retorna los pools a los que pertenece el usuario"""
    stmt = (
        select(WorldCupPool)
        .join(WorldCupPoolMember, WorldCupPoolMember.pool_id == WorldCupPool.id)
        .where(WorldCupPoolMember.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    pools = result.scalars().all()
    
    return {"data": [{"id": p.id, "name": p.name, "invite_code": p.invite_code} for p in pools]}

@router.post("/predictions/bulk")
async def bulk_submit_predictions(
    payload: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Guarda múltiples predicciones de una sola vez, incluyendo el estado del bracket"""
    pool_id = payload.get("pool_id")
    match_predictions = payload.get("match_predictions", [])
    group_predictions = payload.get("group_predictions", [])
    best_thirds = payload.get("best_thirds", [])
    
    if not pool_id:
        raise HTTPException(status_code=400, detail="pool_id es requerido")
        
    # Verificar que el usuario pertenece al pool
    stmt = select(WorldCupPoolMember).where(
        WorldCupPoolMember.pool_id == pool_id,
        WorldCupPoolMember.user_id == current_user.id
    )
    result = await db.execute(stmt)
    member = result.scalar_one_or_none()
    
    if not member:
        raise HTTPException(status_code=403, detail="No tienes acceso a este pool")
        
    # 1. Guardar estado del bracket (grupos, terceros y predicciones de partidos para persistencia total)
    member.bracket_data = {
        "group_predictions": group_predictions,
        "best_thirds": best_thirds,
        "match_predictions": match_predictions # Guardamos todo el bracket aquí también
    }

    # 2. Validación (Opcional - Auditoría de Mejores Terceros)
    # Aquí podríamos usar WorldCupBracketService para verificar que best_thirds coincida con match_predictions
    # Por ahora lo dejamos como hook para futura implementación de scoring automático de grupos
    
    # 3. Guardar predicciones de partidos
    saved_count = 0
    for pred in match_predictions:
        match_id_ext = pred.get("match_id")
        
        # Mapear external_id a match_id real si es necesario
        stmt_m = select(Match.id).where(Match.external_id == str(match_id_ext))
        res_m = await db.execute(stmt_m)
        real_match_id = res_m.scalar_one_or_none()
        
        if not real_match_id:
            # Si no encontramos por external_id, intentamos tratarlo como ID directo (fallback)
            try:
                real_match_id = int(match_id_ext)
            except (ValueError, TypeError):
                continue
        
        # Upsert de predicción usando subquery para encontrar existente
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
        "data": {
            "message": f"Bracket sincronizado: {saved_count} partidos y configuración guardada",
            "saved_matches": saved_count
        }
    }

@router.get("/{pool_id}/my-predictions")
async def get_my_predictions(
    pool_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retorna las predicciones y el estado del bracket del usuario para un pool"""
    # 1. Obtener datos del miembro (bracket_data)
    stmt_m = select(WorldCupPoolMember).where(
        WorldCupPoolMember.pool_id == pool_id,
        WorldCupPoolMember.user_id == current_user.id
    )
    res_m = await db.execute(stmt_m)
    member = res_m.scalar_one_or_none()
    
    if not member:
        raise HTTPException(status_code=403, detail="No eres miembro de este pool")
        
    # 2. Obtener predicciones de partidos con external_id
    stmt_p = (
        select(WorldCupPrediction, Match.external_id)
        .join(Match, Match.id == WorldCupPrediction.match_id)
        .where(WorldCupPrediction.user_id == current_user.id)
    )
    res_p = await db.execute(stmt_p)
    predictions_list = []
    for pred, ext_id in res_p.all():
        predictions_list.append({
            "match_id": ext_id or str(pred.match_id),
            "home_score": pred.home_score,
            "away_score": pred.away_score,
            "penalty_winner_id": pred.penalty_winner_id,
            "is_submitted": True
        })
        
    # 3. Combinar con predicciones guardadas en bracket_data (fallbacks para knockout/hypothetical)
    bracket_preds = (member.bracket_data or {}).get("match_predictions", [])
    
    # Crear un set de IDs ya obtenidos de la tabla para no duplicar
    existing_ids = {p["match_id"] for p in predictions_list}
    
    for bp in bracket_preds:
        if bp.get("match_id") not in existing_ids:
            predictions_list.append({
                "match_id": bp.get("match_id"),
                "home_score": bp.get("home_score"),
                "away_score": bp.get("away_score"),
                "penalty_winner_id": bp.get("penalty_winner_id"),
                "is_submitted": True
            })
        
    return {
        "data": {
            "bracket_data": member.bracket_data or {},
            "match_predictions": predictions_list
        }
    }

@router.get("/predictions/champion", response_model=WorldCupChampionResponse)
async def get_champion_prediction(
    db: AsyncSession = Depends(get_db)
):
    """Retorna las probabilidades de campeón de la IA basadas en ELO y métricas."""
    service = WorldCupService(db)
    return await service.get_champion_predictions()
