# backend/app/api/v1/content.py
"""
Endpoints para contenido dinámico de landing.
Diseño: lecturas públicas cacheadas + escrituras protegidas con rol admin.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text, func
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.admin_content import AdminContentBlock, AdSlot, UserComment
from app.schemas.content import ContentBlockPublic, AdSlotPublic, CommentCreate, CommentPublic
from app.core.security import get_current_active_user, require_admin_role
from app.models.user import User
import json
from typing import List

router = APIRouter(prefix="/content", tags=["content"])

@router.get("/sections/{section_slug}", response_model=List[ContentBlockPublic])
async def get_public_content(
    section_slug: str,
    audience: str = "guests",  # 'guests', 'registered', 'premium'
    db: AsyncSession = Depends(get_db)
):
    """
    Obtiene bloques activos para una sección.
    Filtro por target_audience: 'all' siempre visible, otros según contexto.
    """
    # Query optimizada con tus índices
    stmt = (
        select(AdminContentBlock)
        .where(AdminContentBlock.section_slug == section_slug)
        .where(AdminContentBlock.is_active == True)
        .where((AdminContentBlock.target_audience == 'all') | (AdminContentBlock.target_audience == audience))
        .order_by(AdminContentBlock.order_index.asc())
    )
    
    result = await db.execute(stmt)
    blocks = result.scalars().all()
    
    return blocks

@router.get("/ads/slot/{slot_name}", response_model=List[AdSlotPublic])
async def get_all_ads_for_slot(
    slot_name: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna TODOS los anuncios activos para un slot.
    Diseñado para rotación temporizada en el frontend.
    """
    stmt = (
        select(AdSlot)
        .where(AdSlot.slot_name == slot_name)
        .where(AdSlot.is_active == True)
        .where((AdSlot.start_date == None) | (AdSlot.start_date <= func.now()))
        .where((AdSlot.end_date == None) | (AdSlot.end_date >= func.now()))
        .order_by(text("(config_json->>'rotation_weight')::float DESC NULLS LAST"))
    )
    
    result = await db.execute(stmt)
    ads = result.scalars().all()
    
    # Track impressions for all returned
    for ad in ads:
        ad.impression_count += 1
    await db.commit()
    
    return ads

@router.post("/ads/{ad_id}/click")
async def track_ad_click(
    ad_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Registra un click en un anuncio."""
    stmt = select(AdSlot).where(AdSlot.id == ad_id)
    result = await db.execute(stmt)
    ad = result.scalar_one_or_none()
    
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    
    ad.click_count += 1
    await db.commit()
    
    return {"ok": True, "clicks": ad.click_count}

@router.get("/ads/{slot_name}", response_model=AdSlotPublic)
async def get_ad_for_slot(
    slot_name: str,
    user_country: str | None = Query(None, description="Código ISO del país para targeting"),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna un anuncio activo para el slot.
    Incrementa impression_count.
    """
    stmt = (
        select(AdSlot)
        .where(AdSlot.slot_name == slot_name)
        .where(AdSlot.is_active == True)
        .where((AdSlot.start_date == None) | (AdSlot.start_date <= func.now()))
        .where((AdSlot.end_date == None) | (AdSlot.end_date >= func.now()))
        .order_by(text("RANDOM() * 1.0 DESC"))
        .limit(1)
    )
    
    result = await db.execute(stmt)
    ad = result.scalar_one_or_none()
    
    if not ad:
        raise HTTPException(status_code=404, detail="No active ads for this slot")
    
    ad.impression_count += 1
    await db.commit()
    
    return ad



@router.post("/comments", response_model=CommentPublic, status_code=201)
async def create_comment(
    comment: CommentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Crea comentario de usuario (requiere auth, moderación pendiente)."""
    new_comment = UserComment(
        user_id=current_user.id,
        section_ref=comment.section_ref,
        content=comment.content[:1000],  # Sanitización básica
        is_approved=False  # Moderación requerida
    )
    db.add(new_comment)
    await db.commit()
    
    # Recargar con la relación de usuario para el esquema CommentPublic
    stmt = select(UserComment).where(UserComment.id == new_comment.id).options(selectinload(UserComment.user))
    result = await db.execute(stmt)
    return result.scalar_one()


    return comments


# --- Endpoints Administrativos (Moderación) ---

@router.get("/admin/comments", response_model=List[CommentPublic])
async def list_all_comments(
    approved: bool | None = Query(None, description="Filtrar por estado de aprobación"),
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Lista todos los comentarios para moderación (requiere admin)."""
    stmt = (
        select(UserComment)
        .options(selectinload(UserComment.user))
        .order_by(UserComment.created_at.desc())
        .limit(limit)
    )
    
    if approved is not None:
        stmt = stmt.where(UserComment.is_approved == approved)
        
    result = await db.execute(stmt)
    return result.scalars().all()

@router.patch("/admin/comments/{comment_id}/approve", response_model=CommentPublic)
async def approve_comment(
    comment_id: int,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Aprueba un comentario pendiente."""
    stmt = select(UserComment).where(UserComment.id == comment_id)
    result = await db.execute(stmt)
    comment = result.scalar_one_or_none()
    
    if not comment:
        raise HTTPException(status_code=404, detail="Comentario no encontrado")
        
    comment.is_approved = True
    await db.commit()
    await db.refresh(comment)
    
    return comment

@router.delete("/admin/comments/{comment_id}", status_code=204)
async def delete_comment(
    comment_id: int,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Elimina un comentario (rechazo o moderación reactiva)."""
    stmt = select(UserComment).where(UserComment.id == comment_id)
    result = await db.execute(stmt)
    comment = result.scalar_one_or_none()
    
    if not comment:
        raise HTTPException(status_code=404, detail="Comentario no encontrado")
        
    await db.delete(comment)
    await db.commit()
    
    return Response(status_code=204)
