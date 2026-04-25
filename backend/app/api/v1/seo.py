# backend/app/api/v1/seo.py
"""
Endpoints para SEO dinámico: sitemap.xml y robots.txt.
Optimizado para PostgreSQL y visibilidad en Google.
"""
from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db
from datetime import datetime
from app.config import settings

router = APIRouter(tags=["seo"])

@router.get("/sitemap.xml", response_class=Response)
async def get_sitemap(db: AsyncSession = Depends(get_db)):
    """
    Genera sitemap.xml con rutas públicas indexables.
    Incluye partidos próximos con predicciones públicas.
    """
    # Query optimizada para obtener slugs de partidos próximos
    query = text("""
      SELECT 
        m.id, m.scheduled_at as match_date, c.slug as competition_slug, 
        h.name as home_team, a.name as away_team
      FROM matches m
      JOIN competitions c ON m.competition_id = c.id
      JOIN teams h ON m.home_team_id = h.id
      JOIN teams a ON m.away_team_id = a.id
      WHERE m.scheduled_at >= NOW() - INTERVAL '1 day'
      ORDER BY m.scheduled_at DESC
      LIMIT 1000
    """)
    
    result = await db.execute(query)
    matches = result.mappings().all()
    
    xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ]
    
    # Rutas estáticas base
    base_url = "https://ozmar.sport" # O usar settings.API_URL si es la misma base
    for path in ['', '/predicciones', '/quinielas', '/track-record']:
        xml.append(f"""
          <url>
            <loc>{base_url}/es{path}</loc>
            <lastmod>{datetime.utcnow().strftime('%Y-%m-%d')}</lastmod>
            <changefreq>daily</changefreq>
            <priority>0.8</priority>
          </url>
        """)
        xml.append(f"""
          <url>
            <loc>{base_url}/en{path}</loc>
            <lastmod>{datetime.utcnow().strftime('%Y-%m-%d')}</lastmod>
            <changefreq>daily</changefreq>
            <priority>0.8</priority>
          </url>
        """)
    
    # Rutas dinámicas de partidos
    for m in matches:
        # Generamos un slug amigable: real-madrid-vs-barcelona-123
        match_slug = f"{m['home_team'].lower().replace(' ', '-')}-vs-{m['away_team'].lower().replace(' ', '-')}-{m['id']}"
        xml.append(f"""
          <url>
            <loc>{base_url}/es/partidos/{match_slug}</loc>
            <lastmod>{m['match_date'].strftime('%Y-%m-%d')}</lastmod>
            <changefreq>hourly</changefreq>
            <priority>0.9</priority>
          </url>
        """)
    
    xml.append('</urlset>')
    
    return Response(content='\n'.join(xml), media_type='application/xml')

@router.get("/robots.txt", response_class=Response)
async def get_robots():
    """Configuración de robots.txt para control de indexación."""
    content = [
        "User-agent: *",
        "Allow: /",
        "Allow: /es/predicciones",
        "Allow: /es/partidos/",
        "Allow: /es/quinielas",
        "Allow: /es/track-record",
        "Allow: /sitemap.xml",
        "",
        "# Bloquear áreas privadas y administrativas",
        "Disallow: /dashboard",
        "Disallow: /admin",
        "Disallow: /api/",
        "Disallow: /*?*preview=true",
        "",
        f"Sitemap: https://ozmar.sport/sitemap.xml"
    ]
    return Response(content='\n'.join(content), media_type='text/plain')
