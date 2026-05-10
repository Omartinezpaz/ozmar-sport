# backend/app/services/seo_service.py
"""
Servicio centralizado para la gestión de SEO dinámico.
Maneja la generación de Sitemaps, Robots.txt, JSON-LD (Structured Data) y RSS Feeds.
"""
import logging
import re
import unicodedata
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy import text, select, or_, and_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload, joinedload
from app.models.match import Match
from app.models.blog import BlogPost
from app.models.competition import Competition
from app.models.team import Team
from app.models.country import Country
from app.models.player import Player, TopScorer
from app.models.advanced_metrics import PlayerXGStats
from app.models.h2h import HeadToHead
from app.models.statistic import MatchStatistic
from app.models.prediction import Prediction
from app.models.seo import SEOMetadata
from app.models.admin import AdminSetting
from app.config import settings

logger = logging.getLogger(__name__)
import httpx

class SEOService:
    _sitemap_cache: Dict[str, Any] = {}

    @staticmethod
    def get_base_url() -> str:
        """Retorna la URL base configurada (con protocolo)."""
        domain = settings.SITE_DOMAIN.strip()
        if not domain.startswith(("http://", "https://")):
            return f"https://{domain}"
        return domain

    @staticmethod
    def slugify(text: str) -> str:
        """
        Normaliza un texto para ser usado en una URL (slug).
        Mejorado para manejar más caracteres y casos de borde.
        """
        if not text:
            return ""
        # Normalizar caracteres (quitar tildes, etc)
        text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('utf-8')
        # Convertir a minúsculas y quitar caracteres no alfanuméricos (excepto espacios y guiones)
        text = re.sub(r'[^\w\s-]', '', text).lower().strip()
        # Reemplazar espacios, guiones bajos y múltiples guiones por un solo guion
        text = re.sub(r'[-\s_]+', '-', text)
        return text

    @staticmethod
    def get_canonical_url(path: str, base_url: Optional[str] = None) -> str:
        """Retorna la URL canónica para un path dado."""
        base = base_url or SEOService.get_base_url()
        return f"{base}{path}"

    @staticmethod
    def get_hreflangs(path: str, base_url: Optional[str] = None) -> List[Dict[str, str]]:
        """
        Genera la lista de etiquetas hreflang para SEO internacional.
        """
        base = base_url or SEOService.get_base_url()
        locales = ['es', 'en']
        # Limpiar el path de locales existentes y barras duplicadas
        clean_path = path
        for loc in locales:
            if path.startswith(f"/{loc}/"):
                clean_path = path[len(f"/{loc}"):]
                break
            elif path == f"/{loc}":
                clean_path = "/"
                break
        
        if not clean_path.startswith("/"):
            clean_path = f"/{clean_path}"
            
        links = []
        for loc in locales:
            links.append({
                "rel": "alternate",
                "hreflang": loc,
                "href": f"{base}/{loc}{clean_path}"
            })
        
        # x-default apunta a la versión principal (es)
        links.append({
            "rel": "alternate",
            "hreflang": "x-default",
            "href": f"{base}/es{clean_path}"
        })
        return links

    @staticmethod
    async def generate_sitemap_xml(db: AsyncSession, base_url: Optional[str] = None) -> str:
        """
        Genera el contenido XML del sitemap dinámico optimizado para Google.
        Incluye rutas estáticas, partidos próximos, ligas activas, equipos y artículos de blog.
        """
        cache_key = "sitemap_xml"
        now = datetime.now(timezone.utc)
        
        # Verificar caché
        if cache_key in SEOService._sitemap_cache:
            entry = SEOService._sitemap_cache[cache_key]
            if now < entry["expires"]:
                return entry["data"]

        base = base_url or SEOService.get_base_url()
        xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
        ]

        # 1. Rutas Estáticas (Multi-idioma)
        # Añadidas nuevas secciones: /estadisticas, /legal
        static_paths = ['', '/predicciones', '/quinielas', '/track-record', '/blog', '/mundial-2026', '/estadisticas']
        locales = ['es', 'en']
        now_str = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        
        for path in static_paths:
            for locale in locales:
                loc_path = f"/{locale}{path}" if path else f"/{locale}"
                url = f"{base}{loc_path}"
                xml.append("  <url>")
                xml.append(f"    <loc>{url}</loc>")
                xml.append(f"    <lastmod>{now_str}</lastmod>")
                xml.append(f"    <changefreq>daily</changefreq>")
                xml.append(f"    <priority>{'1.0' if path == '' else '0.8'}</priority>")
                for l in locales:
                    alt_path = f"/{l}{path}" if path else f"/{l}"
                    xml.append(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{base}{alt_path}"/>')
                xml.append("  </url>")

        # 2. Partidos Próximos (Próximos 7 días) con carga de equipos
        stmt_matches = (
            select(Match)
            .options(
                selectinload(Match.home_team), 
                selectinload(Match.away_team),
                selectinload(Match.competition)
            )
            .where(Match.scheduled_at >= now, Match.scheduled_at <= now + timedelta(days=7))
        )
        result_matches = await db.execute(stmt_matches)
        for m in result_matches.scalars().all():
            home_slug = SEOService.slugify(m.home_team.name)
            away_slug = SEOService.slugify(m.away_team.name)
            match_slug = f"{home_slug}-vs-{away_slug}-{m.id}"
            for loc in locales:
                # Prioridad basada en importancia (estimada por liga o proximidad)
                priority = 0.9
                if m.competition and m.competition.is_active:
                    priority = 0.95
                
                xml.append(f"  <url><loc>{base}/{loc}/partidos/{match_slug}</loc><changefreq>hourly</changefreq><priority>{priority}</priority></url>")

        # 3. Ligas Activas
        stmt_comps = select(Competition).where(Competition.is_active == True)
        result_comps = await db.execute(stmt_comps)
        for comp in result_comps.scalars().all():
            for loc in locales:
                xml.append(f"  <url><loc>{base}/{loc}/ligas/{comp.slug}</loc><changefreq>daily</changefreq><priority>0.7</priority></url>")

        # 4. Artículos del Blog
        stmt_posts = select(BlogPost).where(BlogPost.is_published == True)
        result_posts = await db.execute(stmt_posts)
        for post in result_posts.scalars().all():
            for loc in locales:
                xml.append(f"  <url><loc>{base}/{loc}/blog/{post.slug}</loc><lastmod>{post.updated_at.strftime('%Y-%m-%d')}</lastmod><priority>0.6</priority></url>")

        # 5. Jugadores Destacados (Limitado a 500 para evitar sitemaps masivos)
        stmt_players = select(Player).limit(500)
        result_players = await db.execute(stmt_players)
        for player in result_players.scalars().all():
            player_slug = f"{SEOService.slugify(player.name)}-{player.id}"
            for loc in locales:
                xml.append(f"  <url><loc>{base}/{loc}/jugadores/{player_slug}</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>")

        xml.append('</urlset>')
        sitemap_content = '\n'.join(xml)
        
        # Guardar en caché
        SEOService._sitemap_cache[cache_key] = {
            "data": sitemap_content,
            "expires": now + timedelta(seconds=settings.SEO_CACHE_TTL)
        }
        
        # Opcional: Ping si está habilitado y es nuevo
        if settings.SEO_PING_ENABLED:
            await SEOService.ping_search_engines()

        return sitemap_content

    @staticmethod
    def generate_robots_txt(base_url: Optional[str] = None) -> str:
        """Genera el contenido estándar de robots.txt."""
        base = base_url or SEOService.get_base_url()
        return "\n".join([
            "User-agent: *",
            "Allow: /",
            "Allow: /es/predicciones",
            "Allow: /es/partidos/",
            "Allow: /es/quinielas",
            "Allow: /es/track-record",
            "Allow: /es/blog/",
            "Allow: /es/mundial-2026",
            "Allow: /sitemap.xml",
            "",
            "Disallow: /dashboard",
            "Disallow: /admin",
            "Disallow: /api/",
            "Disallow: /_next/",
            "Disallow: /*?*preview=true",
            "",
            f"Sitemap: {base}/sitemap.xml"
        ])

    @staticmethod
    async def ping_search_engines():
        """Notifica a Google y Bing sobre la actualización del sitemap."""
        base = SEOService.get_base_url()
        sitemap_url = f"{base}/sitemap.xml"
        
        engines = [
            f"https://www.google.com/ping?sitemap={sitemap_url}",
            f"https://www.bing.com/ping?sitemap={sitemap_url}"
        ]
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            for url in engines:
                try:
                    resp = await client.get(url)
                    logger.info(f"Ping sent to {url} - Status: {resp.status_code}")
                except Exception as e:
                    logger.warning(f"Failed to ping {url}: {e}")

    @staticmethod
    async def get_match_json_ld(db: AsyncSession, match_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Genera el esquema JSON-LD enriquecido para un partido (SportsEvent).
        """
        base = base_url or SEOService.get_base_url()
        stmt = (
            select(Match)
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.competition),
                selectinload(Match.prediction)
            )
            .where(Match.id == match_id)
        )
        result = await db.execute(stmt)
        match = result.scalar_one_or_none()
        
        if not match:
            return []
            
        home_slug = SEOService.slugify(match.home_team.name)
        away_slug = SEOService.slugify(match.away_team.name)
        match_slug = f"{home_slug}-vs-{away_slug}-{match.id}"
        
        # Mapeo de estados para Schema.org
        status_map = {
            "scheduled": "https://schema.org/EventScheduled",
            "live": "https://schema.org/EventLive",
            "in_play": "https://schema.org/EventLive",
            "finished": "https://schema.org/EventScheduled",
            "cancelled": "https://schema.org/EventCancelled",
            "postponed": "https://schema.org/EventPostponed"
        }
        
        description_map = {
            "es": f"Análisis y predicción IA para {match.home_team.name} vs {match.away_team.name} en {match.competition.name}.",
            "en": f"AI analysis and prediction for {match.home_team.name} vs {match.away_team.name} in {match.competition.name}."
        }

        schema = {
            "@context": "https://schema.org",
            "@type": "SportsEvent",
            "name": f"{match.home_team.name} vs {match.away_team.name}",
            "description": description_map.get(locale, description_map["es"]),
            "startDate": match.scheduled_at.isoformat(),
            "eventStatus": status_map.get(match.status, "https://schema.org/EventScheduled"),
            "sport": "https://schema.org/Soccer",
            "homeTeam": {
                "@type": "SportsTeam",
                "name": match.home_team.name,
                "image": f"{base}/api/teams/{match.home_team_id}/logo",
                "url": f"{base}/{locale}/equipos/{SEOService.slugify(match.home_team.name)}-{match.home_team_id}"
            },
            "awayTeam": {
                "@type": "SportsTeam",
                "name": match.away_team.name,
                "image": f"{base}/api/teams/{match.away_team_id}/logo",
                "url": f"{base}/{locale}/equipos/{SEOService.slugify(match.away_team.name)}-{match.away_team_id}"
            },
            "location": {
                "@type": "Place",
                "name": match.venue or "Estadio por confirmar",
                "address": {
                    "@type": "PostalAddress",
                    "addressCountry": match.competition.country.name if match.competition and match.competition.country else "Global"
                }
            },
            "organizer": {
                "@type": "SportsOrganization",
                "name": match.competition.name,
                "url": f"{base}/{locale}/ligas/{match.competition.slug}",
                "logo": match.competition.logo_url
            },
            "isPartOf": {
                "@type": "SportsEventSeries",
                "name": match.competition.name,
                "url": f"{base}/{locale}/ligas/{match.competition.slug}"
            }
        }

        # Añadir resultados si el partido terminó o está en vivo
        if match.status in ["live", "in_play", "finished"]:
            schema["recordedIn"] = {
                "@type": "PropertyValue",
                "name": "Final Score" if match.status == "finished" else "Live Score",
                "value": f"{match.score_home}-{match.score_away}"
            }

        schemas = [
            schema,
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio" if locale == "es" else "Home", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Partidos" if locale == "es" else "Matches", "item": f"{base}/{locale}/partidos"},
                    {"@type": "ListItem", "position": 3, "name": match.competition.name, "item": f"{base}/{locale}/ligas/{match.competition.slug}"},
                    {"@type": "ListItem", "position": 4, "name": f"{match.home_team.name} vs {match.away_team.name}", "item": f"{base}/{locale}/partidos/{match_slug}"}
                ]
            }
        ]
        return schemas

    @staticmethod
    async def get_competition_json_ld(db: AsyncSession, comp_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD profesional para una competición (Liga/Torneo)."""
        base = base_url or SEOService.get_base_url()
        from app.models.competition import CompetitionSeason
        
        stmt = (
            select(Competition)
            .options(
                selectinload(Competition.country), 
                selectinload(Competition.federation),
                selectinload(Competition.matches.and_(Match.scheduled_at > datetime.now())).options(
                    joinedload(Match.home_team),
                    joinedload(Match.away_team)
                )
            )
            .where(Competition.id == comp_id)
        )
        result = await db.execute(stmt)
        comp = result.scalar_one_or_none()
        if not comp: return []

        # Obtener temporada actual
        stmt_season = select(CompetitionSeason).where(CompetitionSeason.competition_id == comp_id, CompetitionSeason.is_current == True)
        res_season = await db.execute(stmt_season)
        season = res_season.scalar_one_or_none()

        description = (
            f"Resultados, estadísticas, posiciones y predicciones IA para la {comp.name}." 
            if locale == "es" else 
            f"Results, stats, standings and AI predictions for {comp.name}."
        )
        if season:
            description += f" Temporada {season.name}."

        schema = {
            "@context": "https://schema.org",
            "@type": "SportsOrganization",
            "name": comp.name,
            "description": description,
            "url": f"{base}/{locale}/ligas/{comp.slug}",
            "logo": comp.logo_url,
            "sport": "https://schema.org/Soccer",
            "areaServed": {
                "@type": "Country",
                "name": comp.country.name if comp.country else "International"
            }
        }

        if comp.federation:
            schema["parentOrganization"] = {
                "@type": "SportsOrganization",
                "name": comp.federation.name,
                "url": comp.federation.website_url if hasattr(comp.federation, 'website_url') else None
            }

        # Añadir eventos recientes/próximos
        if comp.matches:
            events = []
            for m in comp.matches[:5]: # Mostrar solo los 5 más próximos
                events.append({
                    "@type": "SportsEvent",
                    "name": f"{m.home_team.name} vs {m.away_team.name}",
                    "startDate": m.scheduled_at.isoformat(),
                    "location": {
                        "@type": "Place",
                        "name": m.venue or m.home_team.stadium or "TBD"
                    }
                })
            schema["event"] = events

        return [
            schema,
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio" if locale == "es" else "Home", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Ligas" if locale == "es" else "Leagues", "item": f"{base}/{locale}/ligas"},
                    {"@type": "ListItem", "position": 3, "name": comp.name, "item": f"{base}/{locale}/ligas/{comp.slug}"}
                ]
            }
        ]

    @staticmethod
    async def get_team_json_ld(db: AsyncSession, team_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD detallado para un equipo, incluyendo estadio y organización."""
        base = base_url or SEOService.get_base_url()
        stmt = (
            select(Team)
            .options(selectinload(Team.country))
            .where(Team.id == team_id)
        )
        result = await db.execute(stmt)
        team = result.scalar_one_or_none()
        if not team: return []

        team_slug = team.slug or f"{SEOService.slugify(team.name)}-{team.id}"
        
        # Jugadores (TeamSquad)
        from app.models.player import TeamSquad, Player
        stmt_players = (
            select(Player)
            .join(TeamSquad)
            .where(TeamSquad.team_id == team_id)
            .limit(11)
        )
        res_players = await db.execute(stmt_players)
        players = res_players.scalars().all()
        
        athletes = []
        for p in players:
            athletes.append({
                "@type": "Person",
                "name": p.name,
                "jobTitle": p.position or "Futbolista",
                "url": f"{base}/{locale}/jugadores/{SEOService.slugify(p.name)}-{p.id}"
            })

        schema = {
            "@context": "https://schema.org",
            "@type": "SportsTeam",
            "name": team.name,
            "url": f"{base}/{locale}/equipos/{team_slug}",
            "logo": team.logo_url or f"{base}/api/teams/{team.id}/logo",
            "sport": "https://schema.org/Soccer",
            "athlete": athletes,
            "memberOf": [
                {
                    "@type": "SportsOrganization",
                    "name": team.country.name if team.country else "International"
                }
            ],
            "additionalProperty": [
                {
                    "@type": "PropertyValue",
                    "name": "ELO Rating",
                    "value": round(team.elo_rating, 2)
                }
            ]
        }

        if team.stadium:
            schema["location"] = {
                "@type": "Place",
                "name": team.stadium,
                "amenityFeature": [
                    {
                        "@type": "LocationFeatureSpecification",
                        "name": "Capacity",
                        "value": team.stadium_capacity,
                        "valueReference": "Seating"
                    }
                ] if team.stadium_capacity else []
            }

        if team.founded_year:
            schema["foundingDate"] = str(team.founded_year)
            schema["additionalProperty"].append({
                "@type": "PropertyValue",
                "name": "Founded",
                "value": team.founded_year
            })

        return [
            schema,
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio" if locale == "es" else "Home", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Equipos" if locale == "es" else "Teams", "item": f"{base}/{locale}/equipos"},
                    {"@type": "ListItem", "position": 3, "name": team.name, "item": f"{base}/{locale}/equipos/{team_slug}"}
                ]
            }
        ]

    @staticmethod
    async def get_player_json_ld(db: AsyncSession, player_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD profesional para un jugador (Person/Athlete)."""
        base = base_url or SEOService.get_base_url()
        stmt = (
            select(Player)
            .options(
                selectinload(Player.top_scorer_entries).joinedload(TopScorer.competition)
            )
            .where(Player.id == player_id)
        )
        result = await db.execute(stmt)
        player = result.scalar_one_or_none()
        if not player: return []

        # Buscar métricas avanzadas recientes (promedio de xG)
        stmt_xg = select(PlayerXGStats).where(PlayerXGStats.player_id == player_id).order_by(PlayerXGStats.created_at.desc()).limit(10)
        res_xg = await db.execute(stmt_xg)
        xg_stats = res_xg.scalars().all()
        avg_xg = sum(s.xg for s in xg_stats) / len(xg_stats) if xg_stats else 0

        player_slug = f"{SEOService.slugify(player.name)}-{player.id}"
        
        # Construir resumen de carrera y métricas
        stats_summary = []
        for entry in player.top_scorer_entries:
            stats_summary.append({
                "@type": "PropertyValue",
                "name": f"Goles en {entry.competition.name}",
                "value": entry.goals
            })
        
        if avg_xg > 0:
            stats_summary.append({
                "@type": "PropertyValue",
                "name": "xG Promedio (Últimos 10)",
                "value": round(avg_xg, 2)
            })

        return [
            {
                "@context": "https://schema.org",
                "@type": "Person",
                "name": player.name,
                "jobTitle": player.position or "Futbolista",
                "image": player.photo_url,
                "url": f"{base}/{locale}/jugadores/{player_slug}",
                "identifier": player.external_id,
                "description": f"Estadísticas completas de {player.name}. Rendimiento de xG, goles y asistencias.",
                "mainEntityOfPage": {
                    "@type": "WebPage",
                    "@id": f"{base}/{locale}/jugadores/{player_slug}"
                },
                "additionalProperty": stats_summary
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Jugadores", "item": f"{base}/{locale}/jugadores"},
                    {"@type": "ListItem", "position": 3, "name": player.name, "item": f"{base}/{locale}/jugadores/{player_slug}"}
                ]
            }
        ]

    @staticmethod
    async def get_h2h_json_ld(db: AsyncSession, team1_id: int, team2_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD para enfrentamientos históricos (Head-to-Head)."""
        base = base_url or SEOService.get_base_url()
        
        # Buscar equipos
        stmt_teams = select(Team).where(Team.id.in_([team1_id, team2_id]))
        res_teams = await db.execute(stmt_teams)
        teams = {t.id: t for t in res_teams.scalars().all()}
        if len(teams) < 2: return []

        team1, team2 = teams[team1_id], teams[team2_id]
        
        # Buscar últimos 5 enfrentamientos
        stmt_h2h = (
            select(HeadToHead)
            .where(
                or_(
                    and_(HeadToHead.home_team_id == team1_id, HeadToHead.away_team_id == team2_id),
                    and_(HeadToHead.home_team_id == team2_id, HeadToHead.away_team_id == team1_id)
                )
            )
            .order_by(HeadToHead.match_date.desc())
            .limit(5)
        )
        result = await db.execute(stmt_h2h)
        history = result.scalars().all()

        h2h_events = []
        for h in history:
            h2h_events.append({
                "@type": "SportsEvent",
                "name": f"{h.home_team.name} vs {h.away_team.name}",
                "startDate": h.match_date.isoformat(),
                "recordedIn": {
                    "@type": "PropertyValue",
                    "name": "Score",
                    "value": h.score
                }
            })

        return [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": f"Historial de enfrentamientos: {team1.name} vs {team2.name}",
            "description": f"Últimos resultados y estadísticas H2H entre {team1.name} y {team2.name}.",
            "itemListElement": h2h_events
        }]

    @staticmethod
    async def get_prediction_json_ld(db: AsyncSession, prediction_id: int, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD profesional para un Pick/Pronóstico."""
        base = base_url or SEOService.get_base_url()
        stmt = (
            select(Prediction)
            .options(joinedload(Prediction.match).joinedload(Match.home_team), joinedload(Prediction.match).joinedload(Match.away_team))
            .where(Prediction.id == prediction_id)
        )
        result = await db.execute(stmt)
        pred = result.scalar_one_or_none()
        if not pred: return []

        return [{
            "@context": "https://schema.org",
            "@type": "AnalysisNewsArticle",
            "headline": f"Pronóstico IA: {pred.match.home_team.name} vs {pred.match.away_team.name}",
            "description": pred.ai_reasoning[:200] if pred.ai_reasoning else "Análisis predictivo basado en modelos Dixon-Coles y XGBoost.",
            "author": {
                "@type": "Organization",
                "name": "Ozmar Sport AI"
            },
            "about": {
                "@type": "SportsEvent",
                "name": f"{pred.match.home_team.name} vs {pred.match.away_team.name}"
            },
            "mentions": [
                {
                    "@type": "PropertyValue",
                    "name": "Pick Recomendado",
                    "value": pred.pick
                },
                {
                    "@type": "PropertyValue",
                    "name": "Expected Value (EV)",
                    "value": f"{pred.ev_value * 100:.2f}%"
                }
            ]
        }]

    @staticmethod
    async def get_blog_json_ld(db: AsyncSession, post_id: int, base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Genera el esquema JSON-LD para un post del blog.
        """
        base = base_url or SEOService.get_base_url()
        stmt = select(BlogPost).where(BlogPost.id == post_id)
        result = await db.execute(stmt)
        post = result.scalar_one_or_none()
        
        if not post:
            return []
            
        return [
            {
                "@context": "https://schema.org",
                "@type": "NewsArticle",
                "headline": post.title,
                "description": post.excerpt or post.content[:160],
                "image": [post.featured_image] if post.featured_image else [f"{base}/og-default.png"],
                "datePublished": post.published_at.isoformat() if post.published_at else None,
                "dateModified": post.updated_at.isoformat() if post.updated_at else None,
                "author": [{
                    "@type": "Person",
                    "name": "Ozmar Sport AI",
                    "url": f"{base}/about"
                }],
                "publisher": {
                    "@type": "Organization",
                    "name": "Ozmar Sport",
                    "logo": {
                        "@type": "ImageObject",
                        "url": f"{base}/logo-dark.png"
                    }
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/es"},
                    {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{base}/es/blog"},
                    {"@type": "ListItem", "position": 3, "name": post.title, "item": f"{base}/es/blog/{post.slug}"}
                ]
            }
        ]

    @staticmethod
    def get_og_metadata(title: str, description: str, path: str, image: Optional[str] = None, base_url: Optional[str] = None) -> Dict[str, str]:
        """
        Genera metadatos unificados para OpenGraph y Twitter Cards.
        """
        base = base_url or SEOService.get_base_url()
        full_url = f"{base}{path}"
        
        # Lógica para OG Images dinámicas (Next.js og-generation)
        # Si no se pasa imagen, intentamos generar una URL para el endpoint de Next.js
        if not image:
            # Ejemplo: /api/og/match?id=123
            if "/partidos/" in path:
                match_id = path.split("-")[-1]
                if match_id.isdigit():
                    image = f"{base}/api/og/match?id={match_id}"
            elif "/ligas/" in path:
                league_slug = path.split("/")[-1]
                image = f"{base}/api/og/league?slug={league_slug}"
            elif "/equipos/" in path:
                team_slug = path.split("/")[-1]
                image = f"{base}/api/og/team?slug={team_slug}"
        
        default_image = f"{base}/og-default.png"
        final_image = image or default_image
        
        return {
            "title": title,
            "description": description,
            "canonical": SEOService.get_canonical_url(path, base),
            "og:title": title,
            "og:description": description,
            "og:url": full_url,
            "og:image": final_image,
            "og:type": "article" if "/blog/" in path or "/partidos/" in path else "website",
            "og:site_name": settings.SITE_NAME,
            "twitter:card": "summary_large_image",
            "twitter:title": title,
            "twitter:description": description,
            "twitter:image": final_image,
            "twitter:site": "@OzmarSport",
            "hreflangs": SEOService.get_hreflangs(path, base)
        }

    @staticmethod
    async def get_faq_json_ld(db: AsyncSession, match_id: int, locale: str = "es") -> Dict[str, Any]:
        """Genera esquema de FAQ dinámico avanzado para un partido."""
        from sqlalchemy.orm import selectinload
        stmt = (
            select(Match)
            .options(
                selectinload(Match.prediction), 
                selectinload(Match.home_team), 
                selectinload(Match.away_team),
                selectinload(Match.competition)
            )
            .where(Match.id == match_id)
        )
        result = await db.execute(stmt)
        match = result.scalar_one_or_none()
        
        if not match:
            return {}
            
        pred = match.prediction
        
        # Preguntas base
        questions = [
            {
                "@type": "Question",
                "name": f"¿Quién es el favorito para ganar {match.home_team.name} vs {match.away_team.name}?" if locale == "es" else f"Who is favored to win {match.home_team.name} vs {match.away_team.name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"Según nuestro motor híbrido (Dixon-Coles + XGBoost), {match.home_team.name if pred and pred.home_win_prob > pred.away_win_prob else match.away_team.name} tiene la mayor probabilidad de victoria con un {max(pred.home_win_prob, pred.away_win_prob) * 100:.1f}%. El empate se sitúa en un {pred.draw_prob * 100:.1f}%." if pred else "Nuestro análisis estadístico está procesando los datos de rendimiento recientes para determinar el favorito."
                }
            },
            {
                "@type": "Question",
                "name": f"¿Cuál es el pronóstico para {match.home_team.name} vs {match.away_team.name}?" if locale == "es" else f"What is the prediction for {match.home_team.name} vs {match.away_team.name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"La recomendación de la IA es '{pred.pick}'. Este pronóstico se basa en un análisis de más de 50 variables técnicas y tiene un valor esperado del {pred.ev_value * 100:.1f}%." if pred and pred.pick else "Estamos analizando las alineaciones confirmadas y cuotas de mercado para generar el pronóstico final."
                }
            }
        ]

        # Pregunta sobre razonamiento IA
        if pred and pred.ai_reasoning:
            # Limpiar razonamiento para que sea un texto plano corto
            reasoning = pred.ai_reasoning[:300].strip() + "..."
            questions.append({
                "@type": "Question",
                "name": "¿En qué se basa este análisis?" if locale == "es" else "What is this analysis based on?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": reasoning
                }
            })
        
        # Pregunta sobre el marcador exacto
        if pred and pred.predicted_score_home is not None:
             questions.append({
                "@type": "Question",
                "name": f"¿Cuál es el marcador más probable para el {match.home_team.name} vs {match.away_team.name}?" if locale == "es" else f"What is the most likely score for {match.home_team.name} vs {match.away_team.name}?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": f"El modelo proyecta un marcador final de {pred.predicted_score_home} - {pred.predicted_score_away}."
                }
            })

        return {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": questions
        }

    @staticmethod
    async def get_main_json_ld(locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Genera el esquema JSON-LD institucional principal para la Home.
        Incluye Organization, WebSite (con búsqueda) y SoftwareApplication.
        """
        base = base_url or SEOService.get_base_url()
        return [
            {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Ozmar Sport",
                "url": base,
                "logo": f"{base}/logo-dark.png",
                "sameAs": [
                    "https://x.com/OzmarSport",
                    "https://www.instagram.com/ozmar.sport/",
                    "https://t.me/ozmarsport"
                ],
                "contactPoint": {
                    "@type": "ContactPoint",
                    "contactType": "customer support",
                    "email": "support@ozmar.sport"
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Ozmar Sport",
                "url": base,
                "potentialAction": {
                    "@type": "SearchAction",
                    "target": f"{base}/{locale}/buscar?q={{search_term_string}}",
                    "query-input": "required name=search_term_string"
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                "name": "Ozmar Sport AI",
                "operatingSystem": "Web",
                "applicationCategory": "SportsApplication",
                "offers": {
                    "@type": "Offer",
                    "price": "0",
                    "priceCurrency": "USD"
                },
                "aggregateRating": {
                    "@type": "AggregateRating",
                    "ratingValue": "4.9",
                    "ratingCount": "1250"
                }
            }
        ]

    @staticmethod
    async def get_pool_json_ld(locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Esquema específico para la Quiniela del Mundial 2026."""
        base = base_url or SEOService.get_base_url()
        return [
            {
                "@context": "https://schema.org",
                "@type": "Event",
                "name": "Quiniela Mundial 2026 - Ozmar Sport",
                "description": "Participa en la quiniela más avanzada del Mundial 2026. Predice resultados, compite en el ranking y gana con Ozmar Sport.",
                "startDate": "2026-06-11T18:00:00Z",
                "location": {
                    "@type": "Place",
                    "name": "Canadá, México y Estados Unidos"
                },
                "offers": {
                    "@type": "Offer",
                    "url": f"{base}/{locale}/quinielas/mundial-2026",
                    "price": "0",
                    "priceCurrency": "USD",
                    "availability": "https://schema.org/InStock"
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Quinielas", "item": f"{base}/{locale}/quinielas"},
                    {"@type": "ListItem", "position": 3, "name": "Mundial 2026", "item": f"{base}/{locale}/quinielas/mundial-2026"}
                ]
            }
        ]
    @staticmethod
    async def get_stats_json_ld(db: AsyncSession, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD profesional para la página de Track Record / Estadísticas Públicas."""
        base = base_url or SEOService.get_base_url()
        from app.api.v1.stats import get_public_track_record
        
        # Intentamos obtener los datos reales
        try:
            stats_res = await get_public_track_record(db)
            stats = stats_res.data
        except Exception as e:
            logger.warning(f"Error fetching stats for JSON-LD: {e}")
            stats = None

        if not stats or stats.total_predictions == 0:
            # Fallback institucional
            return [{
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": f"Track Record - {settings.SITE_NAME}",
                "description": "Historial verificado de predicciones y rentabilidad de nuestra IA."
            }]

        return [
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": f"Historial de Predicciones y ROI | {settings.SITE_NAME}",
                "description": f"Análisis de transparencia: {stats.total_predictions} picks analizados con un Win Rate del {stats.win_rate}% y ROI del {stats.roi:.2f}% en los últimos 90 días.",
                "mainEntity": {
                    "@type": "Dataset",
                    "name": f"{settings.SITE_NAME} Prediction Performance Data",
                    "description": "Historical performance data of AI-driven football predictions, updated daily.",
                    "license": "https://creativecommons.org/licenses/by-nc/4.0/",
                    "creator": {
                        "@type": "Organization",
                        "name": settings.SITE_NAME,
                        "url": base
                    },
                    "variableMeasured": [
                        {"@type": "PropertyValue", "name": "Win Rate", "value": f"{stats.win_rate}%"},
                        {"@type": "PropertyValue", "name": "ROI", "value": f"{stats.roi:.2f}%"},
                        {"@type": "PropertyValue", "name": "Total Picks", "value": stats.total_predictions},
                        {"@type": "PropertyValue", "name": "Current Streak", "value": stats.current_streak}
                    ]
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Transparencia", "item": f"{base}/{locale}/track-record"}
                ]
            }
        ]

    @staticmethod
    async def generate_rss_feed(db: AsyncSession, base_url: Optional[str] = None) -> str:
        """
        Genera un feed RSS 2.0 con las últimas predicciones de la IA.
        """
        base = base_url or SEOService.get_base_url()
        query = text("""
            SELECT m.id, m.scheduled_at, h.name as home_name, a.name as away_name, p.summary
            FROM matches m
            JOIN teams h ON m.home_team_id = h.id
            JOIN teams a ON m.away_team_id = a.id
            JOIN predictions p ON p.match_id = m.id
            WHERE m.scheduled_at >= NOW() - INTERVAL '2 days'
            ORDER BY m.scheduled_at DESC
            LIMIT 20
        """)
        
        result = await db.execute(query)
        items = result.mappings().all()
        
        rss = [
            '<?xml version="1.0" encoding="UTF-8" ?>',
            '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
            '<channel>',
            f'<title>Ozmar Sport - Predicciones IA de Fútbol</title>',
            f'<link>{base}</link>',
            f'<description>Análisis predictivo de élite (Dixon-Coles + XGBoost) para fútbol global.</description>',
            f'<language>es</language>',
            f'<lastBuildDate>{datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S GMT")}</lastBuildDate>'
        ]
        
        for item in items:
            home_slug = SEOService.slugify(item['home_name'])
            away_slug = SEOService.slugify(item['away_name'])
            match_slug = f"{home_slug}-vs-{away_slug}-{item['id']}"
            
            rss.append(f"""
            <item>
                <title>{item['home_name']} vs {item['away_name']}</title>
                <link>{base}/es/partidos/{match_slug}</link>
                <description>{item['summary'] or 'Análisis premium disponible.'}</description>
                <pubDate>{item['scheduled_at'].strftime("%a, %d %b %Y %H:%M:%S GMT")}</pubDate>
                <guid>{base}/es/partidos/{match_slug}</guid>
            </item>""")
            
        rss.append('</channel></rss>')
        return '\n'.join(rss)

    @staticmethod
    def get_manifest_json(base_url: Optional[str] = None) -> Dict[str, Any]:
        """Genera el contenido para manifest.json (PWA)."""
        base = base_url or SEOService.get_base_url()
        return {
            "name": "Ozmar Sport AI",
            "short_name": "OzmarSport",
            "description": "Plataforma de Inteligencia Deportiva y Predicciones de Fútbol.",
            "start_url": "/",
            "display": "standalone",
            "background_color": "#0a1219",
            "theme_color": "#10b981",
            "icons": [
                {
                    "src": f"{base}/icon-192x192.png",
                    "sizes": "192x192",
                    "type": "image/png"
                },
                {
                    "src": f"{base}/icon-512x512.png",
                    "sizes": "512x512",
                    "type": "image/png"
                }
            ]
        }

    @staticmethod
    async def get_general_stats_json_ld(db: AsyncSession, locale: str = "es", base_url: Optional[str] = None) -> List[Dict[str, Any]]:
        """Genera JSON-LD rico para la página principal de Estadísticas."""
        base = base_url or SEOService.get_base_url()
        
        # Intentar sacar top scorers globales como ejemplo de datos ricos
        stmt = (
            select(TopScorer)
            .options(selectinload(TopScorer.player), selectinload(TopScorer.competition))
            .order_by(desc(TopScorer.goals))
            .limit(5)
        )
        res = await db.execute(stmt)
        tops = res.scalars().all()
        
        dataset_desc = "Explora las métricas más avanzadas del fútbol mundial: xG, ROI de predicciones y tendencias de equipos."
        if tops:
            names = ", ".join([t.player.name for t in tops])
            dataset_desc += f" Incluye datos de goleadores como {names}."

        return [
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": f"Estadísticas Avanzadas de Fútbol | {settings.SITE_NAME}",
                "description": dataset_desc,
                "mainEntity": {
                    "@type": "Dataset",
                    "name": "Global Football Advanced Metrics",
                    "description": dataset_desc,
                    "publisher": {
                        "@type": "Organization",
                        "name": settings.SITE_NAME
                    }
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/{locale}"},
                    {"@type": "ListItem", "position": 2, "name": "Estadísticas", "item": f"{base}/{locale}/estadisticas"}
                ]
            }
        ]

    @staticmethod
    async def get_seo_package(
        db: AsyncSession, 
        path: str, 
        locale: str = "es", 
        entity_id: Optional[int] = None,
        base_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Retorna un paquete completo de SEO (Meta + JSON-LD + Breadcrumbs) 
        para una ruta y entidad específica.
        """
        base = base_url or SEOService.get_base_url()
        
        # 0. Intentar extraer entity_id del path si no viene explícito
        if not entity_id:
            match_id_match = re.search(r'-(\d+)$', path.rstrip('/'))
            if match_id_match:
                try:
                    entity_id = int(match_id_match.group(1))
                except ValueError:
                    pass

        # 1. Buscar Overrides en la Base de Datos (CMS SEO)
        stmt = select(SEOMetadata).where(SEOMetadata.path == path, SEOMetadata.is_active == True)
        result = await db.execute(stmt)
        override = result.scalar_one_or_none()
        
        # 1b. Buscar Overrides en AdminSettings (Configuración Global o de Emergencia)
        # Esto permite definir por ejemplo un sufijo global de título o una meta-descripción base.
        stmt_settings = select(AdminSetting).where(AdminSetting.key.like("seo_%"))
        res_settings = await db.execute(stmt_settings)
        all_settings = {s.key: s.value for s in res_settings.scalars().all()}
        
        title_suffix = all_settings.get("seo_title_suffix", f" | {settings.SITE_NAME}")
        global_desc = all_settings.get("seo_global_description")
        
        # Valores por defecto iniciales
        title = override.title if override and override.title else f"{settings.SITE_NAME} - Inteligencia Deportiva"
        description = override.description if override and override.description else (global_desc or "La plataforma definitiva para predicciones de fútbol con IA.")
        custom_json_ld = override.custom_json_ld if override and override.custom_json_ld else None
        
        json_ld = []
        if custom_json_ld:
            if isinstance(custom_json_ld, list):
                json_ld.extend(custom_json_ld)
            else:
                json_ld.append(custom_json_ld)
        
        # 2. Lógica de Enriquecimiento por Ruta
        if "/partidos/" in path and entity_id:
            json_ld.extend(await SEOService.get_match_json_ld(db, entity_id, locale, base_url))
            faq = await SEOService.get_faq_json_ld(db, entity_id)
            if faq: json_ld.append(faq)
            stmt = select(Match).options(selectinload(Match.home_team), selectinload(Match.away_team)).where(Match.id == entity_id)
            res = await db.execute(stmt)
            m = res.scalar_one_or_none()
            if m:
                title = f"{m.home_team.name} vs {m.away_team.name} - Predicción y Estadísticas | {settings.SITE_NAME}"
                description = f"Análisis experto e IA para el partido {m.home_team.name} vs {m.away_team.name}. Probabilidades, H2H y alineaciones."

        elif "/blog/" in path and entity_id:
            json_ld.extend(await SEOService.get_blog_json_ld(db, entity_id, base_url))
            stmt = select(BlogPost).where(BlogPost.id == entity_id)
            res = await db.execute(stmt)
            p = res.scalar_one_or_none()
            if p:
                title = f"{p.title} | Blog {settings.SITE_NAME}"
                description = p.excerpt or p.content[:160]

        elif "/ligas/" in path:
            # Intentar buscar por slug si no hay entity_id
            c = None
            if entity_id:
                stmt = select(Competition).options(selectinload(Competition.country)).where(Competition.id == entity_id)
                res = await db.execute(stmt)
                c = res.scalar_one_or_none()
            else:
                slug = path.split("/")[-1]
                stmt = select(Competition).options(selectinload(Competition.country)).where(Competition.slug == slug)
                res = await db.execute(stmt)
                c = res.scalar_one_or_none()
                if c: entity_id = c.id

            if c:
                json_ld.extend(await SEOService.get_competition_json_ld(db, c.id, locale, base_url))
                title = f"{c.name} - Estadísticas, Resultados y Predicciones | {settings.SITE_NAME}"
                country_name = c.country.name if c.country else "Internacional"
                description = f"Toda la información sobre {c.name} ({country_name}). Clasificación actualizada, resultados en vivo, estadísticas avanzadas de xG y pronósticos de IA."
                # Generación automática si falta descripción (en este caso ya tenemos un fallback sólido)

        elif "/equipos/" in path:
            t = None
            if entity_id:
                stmt = select(Team).options(selectinload(Team.country)).where(Team.id == entity_id)
                res = await db.execute(stmt)
                t = res.scalar_one_or_none()
            else:
                # Intentar extraer de slug real-madrid-123
                slug_part = path.split("/")[-1]
                team_id_match = re.search(r'-(\d+)$', slug_part)
                if team_id_match:
                    entity_id = int(team_id_match.group(1))
                    stmt = select(Team).options(selectinload(Team.country)).where(Team.id == entity_id)
                    res = await db.execute(stmt)
                    t = res.scalar_one_or_none()

            if t:
                json_ld.extend(await SEOService.get_team_json_ld(db, t.id, locale, base_url))
                title = f"{t.name} - Rendimiento, Plantilla y Análisis xG | {settings.SITE_NAME}"
                stadium_info = f" en {t.stadium}" if t.stadium else ""
                description = f"Sigue el rendimiento de {t.name}{stadium_info}. Análisis detallado de jugadores, historial de partidos, métricas de xG y predicciones de próximos encuentros."

        elif "/jugadores/" in path and entity_id:
            json_ld.extend(await SEOService.get_player_json_ld(db, entity_id, locale, base_url))
            stmt = select(Player).where(Player.id == entity_id)
            res = await db.execute(stmt)
            pl = res.scalar_one_or_none()
            if pl:
                title = f"{pl.name} - Estadísticas, Goles y Perfil | {settings.SITE_NAME}"
                description = f"Perfil completo de {pl.name}. Estadísticas actualizadas, goles, posición ({pl.position}) y rendimiento en ligas principales."

        elif "/comparativa/" in path and entity_id:
            match = re.search(r'(\d+)-vs-(\d+)', path)
            if match:
                t1, t2 = int(match.group(1)), int(match.group(2))
                json_ld.extend(await SEOService.get_h2h_json_ld(db, t1, t2, locale, base_url))
                res_t = await db.execute(select(Team).where(Team.id.in_([t1, t2])))
                teams = res_t.scalars().all()
                if len(teams) == 2:
                    title = f"{teams[0].name} vs {teams[1].name} - Historial y H2H | {settings.SITE_NAME}"
                    description = f"Comparativa histórica entre {teams[0].name} y {teams[1].name}. Resultados previos, rachas y estadísticas cara a cara."

        elif "/quinielas/" in path:
            if "mundial-2026" in path:
                 json_ld.extend(await SEOService.get_pool_json_ld(locale, base_url))
                 title = f"Quiniela Mundial 2026 | {settings.SITE_NAME}"
                 description = "Participa en la quiniela más avanzada del Mundial 2026. Predicciones IA y premios exclusivos."
            elif entity_id:
                json_ld.extend(await SEOService.get_prediction_json_ld(db, entity_id, locale, base_url))

        elif "/track-record" in path:
            title = f"Track Record e Historial Verificado | {settings.SITE_NAME}"
            description = "Transparencia total. Consulta nuestro historial completo de predicciones, ROI acumulado y racha actual. Datos reales, resultados reales."
            json_ld.extend(await SEOService.get_stats_json_ld(db, locale, base))

        elif "/estadisticas" in path:
            json_ld.extend(await SEOService.get_general_stats_json_ld(db, locale, base_url))
            # get_general_stats_json_ld ya devuelve el título en el schema, pero lo seteamos para el metadata
            title = f"Estadísticas Avanzadas de Fútbol | xG, ROI y Win Rate | {settings.SITE_NAME}"
            description = "Explora las métricas más avanzadas del fútbol mundial. ROI de predicciones, ranking de xG por jugador y tendencias de equipos."

        elif "/mundial-2026" in path:
             title = f"Mundial 2026 - Noticias, Grupos y Predicciones | {settings.SITE_NAME}"
             description = "Toda la cobertura del Mundial 2026. Análisis de grupos, sedes en Norteamérica y predicciones de la IA para cada partido."
             json_ld.append({
                 "@context": "https://schema.org",
                 "@type": "WebPage",
                 "name": title,
                 "breadcrumb": {
                     "@type": "BreadcrumbList",
                     "itemListElement": [
                         {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{base}/{locale}"},
                         {"@type": "ListItem", "position": 2, "name": "Mundial 2026", "item": f"{base}/{locale}/mundial-2026"}
                     ]
                 }
             })

        elif path == "/" or path == f"/{locale}":
            json_ld.extend(await SEOService.get_main_json_ld(locale, base_url))

        # 4. Limpieza y Formateo final
        # Si el título no tiene el sufijo y no es un override exacto, lo añadimos
        if title_suffix and title_suffix not in title:
            title = f"{title}{title_suffix}"

        # 3. Generar el Objeto de Metadatos final
        image_override = override.og_image if override and override.og_image else None
        metadata = SEOService.get_og_metadata(title, description, path, image_override, base)
        
        # Sobreescribir canonical si existe en DB
        if override and override.canonical_url:
            metadata["canonical"] = override.canonical_url
            
        return {
            "metadata": metadata,
            "json_ld": json_ld,
            "canonical": metadata["canonical"],
            "hreflangs": metadata["hreflangs"]
        }

