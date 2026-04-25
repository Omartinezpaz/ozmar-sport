# backend/app/api/v1/admin/content.py
"""
CRUD completo para gestión de contenido desde panel admin.
Tu preferencia: auth por rol, validación Pydantic, sin exposición accidental.
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.database import get_db
from app.models.admin_content import AdminContentBlock, AdSlot
from app.schemas.content import ContentBlockCreate, ContentBlockUpdate, ContentBlockPublic, AdSlotPublic
from app.core.security import require_admin_role
from app.core.storage import upload_to_s3
from typing import List, Dict

router = APIRouter(prefix="/admin/content", tags=["admin-content"])

@router.get("/all", response_model=Dict[str, List])
async def get_all_admin_content(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(require_admin_role)
):
    """Obtiene todos los bloques y anuncios para el panel CMS."""
    stmt_blocks = select(AdminContentBlock).order_by(AdminContentBlock.section_slug, AdminContentBlock.order_index)
    res_blocks = await db.execute(stmt_blocks)
    
    stmt_ads = select(AdSlot).order_by(AdSlot.slot_name)
    res_ads = await db.execute(stmt_ads)
    
    return {
        "blocks": res_blocks.scalars().all(),
        "ads": res_ads.scalars().all()
    }

@router.post("/blocks", response_model=ContentBlockPublic, status_code=201)
async def create_block(
    block: ContentBlockCreate,
    current_user = Depends(require_admin_role),
    db: AsyncSession = Depends(get_db)
):
    """Crea nuevo bloque de contenido (solo admin)."""
    # Validación: section_slug + order_index único
    stmt = select(AdminContentBlock).where(
        AdminContentBlock.section_slug == block.section_slug,
        AdminContentBlock.order_index == block.order_index
    )
    existing = await db.execute(stmt)
    if existing.first():
        raise HTTPException(400, "Ya existe un bloque en esta posición para esta sección")
    
    new_block = AdminContentBlock(**block.model_dump())
    db.add(new_block)
    await db.commit()
    await db.refresh(new_block)
    return new_block

@router.patch("/blocks/{block_id}", response_model=ContentBlockPublic)
async def update_block_api(
    block_id: int,
    updates: ContentBlockUpdate,
    current_user = Depends(require_admin_role),
    db: AsyncSession = Depends(get_db)
):
    """Actualiza bloque existente (solo campos enviados)."""
    block = await db.get(AdminContentBlock, block_id)
    if not block:
        raise HTTPException(404, "Bloque no encontrado")
    
    for field, value in updates.model_dump(exclude_unset=True).items():
        setattr(block, field, value)
    
    await db.commit()
    await db.refresh(block)
    return block

@router.post("/ads/{slot_name}/upload", response_model=Dict[str, str])
async def upload_ad_image(
    slot_name: str,
    file: UploadFile = File(...),
    current_user = Depends(require_admin_role),
    db: AsyncSession = Depends(get_db)
):
    """Sube imagen para anuncio."""
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "Solo se permiten imágenes")
    
    # Upload (Local fallback implemented in storage.py)
    s3_url = await upload_to_s3(file, f"ads/{slot_name}/")
    
    # Actualizar ad_slot
    stmt = select(AdSlot).where(AdSlot.slot_name == slot_name)
    res = await db.execute(stmt)
    ad = res.scalar_one_or_none()
    
    if not ad:
        # Si no existe, lo creamos
        ad = AdSlot(slot_name=slot_name, ad_type="image", content_url=s3_url, is_active=True)
        db.add(ad)
    else:
        ad.content_url = s3_url
        
    await db.commit()
    
    return {"url": s3_url, "message": "Imagen subida correctamente"}

@router.delete("/blocks/{block_id}", status_code=204)
async def delete_block(
    block_id: int,
    current_user = Depends(require_admin_role),
    db: AsyncSession = Depends(get_db)
):
    """Desactiva un bloque (soft delete)."""
    block = await db.get(AdminContentBlock, block_id)
    if not block:
        raise HTTPException(404, "Bloque no encontrado")
    
    block.is_active = False
    await db.commit()
    return None
