# backend/app/api/v1/seo.py
"""
Endpoints para SEO dinámico: sitemap.xml, robots.txt y RSS.
Delegación de lógica al SEOService para mayor escalabilidad.
"""
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, Response, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.seo_service import SEOService
from app.config import settings

router = APIRouter(tags=["seo"])

@router.get("/main/json-ld")
async def get_main_json_ld(locale: str = "es"):
    """Retorna el esquema JSON-LD institucional principal."""
    return await SEOService.get_main_json_ld(locale=locale)

@router.get("/quinielas/mundial-2026/json-ld")
async def get_world_cup_json_ld(locale: str = "es"):
    """Retorna el esquema JSON-LD para la quiniela del Mundial 2026."""
    return await SEOService.get_pool_json_ld(locale=locale)

@router.get("/sitemap.xml", response_class=Response)
async def get_sitemap(db: AsyncSession = Depends(get_db)):
    """
    Genera sitemap.xml con rutas públicas indexables.
    Delegado a SEOService.
    """
    try:
        content = await SEOService.generate_sitemap_xml(db)
        return Response(content=content, media_type='application/xml')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generando sitemap: {str(e)}")

@router.get("/robots.txt", response_class=Response)
async def get_robots():
    """Configuración de robots.txt para control de indexación."""
    content = SEOService.generate_robots_txt()
    return Response(content=content, media_type='text/plain')

@router.get("/manifest.json")
async def get_manifest():
    """Retorna el manifest.json para PWA."""
    return SEOService.get_manifest_json()

@router.get("/feed.xml", response_class=Response)
async def get_rss_feed(db: AsyncSession = Depends(get_db)):
    """
    Genera el feed RSS de predicciones.
    """
    try:
        content = await SEOService.generate_rss_feed(db)
        return Response(content=content, media_type='application/xml')
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generando RSS: {str(e)}")

@router.get("/match/{match_id}/json-ld")
async def get_match_json_ld(
    match_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retorna el esquema JSON-LD para un partido específico."""
    schema = await SEOService.get_match_json_ld(db, match_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Match not found")
    return schema

@router.get("/blog/{post_id}/json-ld")
async def get_blog_json_ld(
    post_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retorna el esquema JSON-LD para un post del blog."""
    schema = await SEOService.get_blog_json_ld(db, post_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return schema

@router.get("/competition/{comp_id}/json-ld")
async def get_competition_json_ld(
    comp_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retorna el esquema JSON-LD para una competición."""
    schema = await SEOService.get_competition_json_ld(db, comp_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Competition not found")
    return schema

@router.get("/team/{team_id}/json-ld")
async def get_team_json_ld(
    team_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retorna el esquema JSON-LD para un equipo."""
    schema = await SEOService.get_team_json_ld(db, team_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Team not found")
    return schema

@router.get("/match/{match_id}/faq")
async def get_match_faq_json_ld(
    match_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Retorna el esquema JSON-LD de FAQ para un partido."""
    schema = await SEOService.get_faq_json_ld(db, match_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Match not found")
    return schema

@router.get("/metadata")
async def get_path_metadata(
    path: str,
    locale: str = "es",
    entity_id: Optional[int] = None,
    title: Optional[str] = None,
    description: Optional[str] = None,
    image: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Genera metadatos dinámicos y esquema completo para una ruta específica.
    Intenta obtener un paquete SEO completo (incluyendo overrides del CMS).
    """
    return await SEOService.get_seo_package(
        db=db,
        path=path,
        locale=locale,
        entity_id=entity_id
    )

@router.get("/slugs")
async def get_all_slugs(db: AsyncSession = Depends(get_db)):
    """
    Retorna todos los slugs de ligas y equipos para el sitemap del frontend.
    """
    # Esta lógica es simple y puede permanecer aquí o moverse a TeamService/CompetitionService si crece
    from sqlalchemy import text
    leagues_query = text("SELECT slug FROM competitions WHERE is_active = true AND slug IS NOT NULL")
    teams_query = text("SELECT slug FROM teams WHERE slug IS NOT NULL")
    
    leagues_result = await db.execute(leagues_query)
    teams_result = await db.execute(teams_query)
    
    blog_query = text("SELECT slug FROM blog_posts WHERE is_published = true AND slug IS NOT NULL")
    blog_result = await db.execute(blog_query)

    # Añadir matches (solo futuros y recientes - últimas 24h)
    from datetime import datetime, timedelta
    cutoff = datetime.utcnow() - timedelta(hours=24)
    matches_query = text("""
        SELECT m.external_id 
        FROM matches m 
        WHERE m.scheduled_at > :cutoff 
        AND m.external_id IS NOT NULL 
        LIMIT 1000
    """)
    matches_result = await db.execute(matches_query, {"cutoff": cutoff})
    
    return {
        "leagues": [r[0] for r in leagues_result.all()],
        "teams": [r[0] for r in teams_result.all()],
        "blog": [r[0] for r in blog_result.all()],
        "matches": [r[0] for r in matches_result.all()]
    }
