# backend/app/api/v1/blog.py
"""
Endpoints para el sistema de blog.
Incluye gestión de artículos (CRUD) y visualización pública.
"""
from typing import List, Optional
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func

from app.database import get_db
from app.models.blog import BlogPost
from app.schemas.blog import BlogPostCreate, BlogPostUpdate, BlogPostPublic
from app.core.security import require_admin_role
from app.models.user import User

router = APIRouter(prefix="/blog", tags=["blog"])

# ─── Public Endpoints ─────────────────────────────────────────────────────────

@router.get("/", response_model=List[BlogPostPublic])
async def list_posts(
    skip: int = 0,
    limit: int = 10,
    tag: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Listar posts publicados (público)."""
    stmt = (
        select(BlogPost)
        .where(BlogPost.is_published == True)
        .order_by(desc(BlogPost.published_at))
        .offset(skip)
        .limit(limit)
    )
    
    if tag:
        stmt = stmt.where(BlogPost.tags.contains([tag]))
        
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/{slug}", response_model=BlogPostPublic)
async def get_post(slug: str, db: AsyncSession = Depends(get_db)):
    """Obtener un post específico por slug (público)."""
    stmt = select(BlogPost).where(BlogPost.slug == slug, BlogPost.is_published == True)
    result = await db.execute(stmt)
    post = result.scalar_one_or_none()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post no encontrado"
        )
    return post

# ─── Admin Endpoints ──────────────────────────────────────────────────────────

@router.post("/", response_model=BlogPostPublic, status_code=status.HTTP_201_CREATED)
async def create_post(
    post_in: BlogPostCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Crear un nuevo post (admin)."""
    # Verificar si el slug ya existe
    stmt = select(BlogPost).where(BlogPost.slug == post_in.slug)
    existing = await db.execute(stmt)
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El slug ya está en uso"
        )
    
    new_post = BlogPost(
        **post_in.model_dump(),
        author_id=admin.id
    )
    
    if new_post.is_published and not new_post.published_at:
        new_post.published_at = func.now()
        
    db.add(new_post)
    await db.commit()
    await db.refresh(new_post)
    return new_post

@router.put("/{post_id}", response_model=BlogPostPublic)
async def update_post(
    post_id: int,
    post_in: BlogPostUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Actualizar un post existente (admin)."""
    stmt = select(BlogPost).where(BlogPost.id == post_id)
    result = await db.execute(stmt)
    post = result.scalar_one_or_none()
    
    if not post:
        raise HTTPException(status_code=404, detail="Post no encontrado")
    
    update_data = post_in.model_dump(exclude_unset=True)
    
    # Manejo especial para fecha de publicación
    if update_data.get("is_published") and not post.is_published:
        if not post.published_at:
            post.published_at = func.now()
            
    for field, value in update_data.items():
        setattr(post, field, value)
        
    await db.commit()
    await db.refresh(post)
    return post

@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: int,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Eliminar un post (admin)."""
    stmt = select(BlogPost).where(BlogPost.id == post_id)
    result = await db.execute(stmt)
    post = result.scalar_one_or_none()
    
    if not post:
        raise HTTPException(status_code=404, detail="Post no encontrado")
        
    await db.delete(post)
    await db.commit()
    return None

@router.get("/admin/all", response_model=List[BlogPostPublic])
async def list_all_posts_admin(
    skip: int = 0,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Listar todos los posts incluyendo borradores (admin)."""
    stmt = select(BlogPost).order_by(desc(BlogPost.created_at)).offset(skip).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()

@router.post("/generate", response_model=BlogPostPublic)
async def generate_ai_post(
    topic: str = Query(..., description="Tema del artículo"),
    keywords: List[str] = Query([], description="Palabras clave"),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin_role)
):
    """Generar un borrador de post usando IA (admin)."""
    from app.services.blog_service import BlogService
    try:
        new_post = await BlogService.generate_ai_draft(db, topic, keywords)
        return new_post
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generando post: {str(e)}")
