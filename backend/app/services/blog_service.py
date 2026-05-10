# backend/app/services/blog_service.py
"""
Servicio para la gestión y generación automática de contenido del blog.
Integrado con el motor de prompts para creación de artículos vía IA.
"""
import logging
import re
from datetime import datetime
from typing import List, Optional, Dict, Any

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import joinedload
from app.models.blog import BlogPost
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.team import Team
from app.services.ai_engine import ai_engine
from app.services.prompt_engine import PROMPT_TEMPLATES
from app.services.livescore_client import LiveScoreClient
from app.schemas.blog import BlogPostCreate

logger = logging.getLogger(__name__)

class BlogService:
    @staticmethod
    async def generate_ai_draft(db: AsyncSession, topic: str, keywords: List[str], context_data: str = "No hay datos adicionales disponibles.") -> BlogPost:
        """
        Genera un borrador de post usando IA basado en un tema y contexto estadístico.
        """
        prompt = PROMPT_TEMPLATES["blog_post"].format(
            topic=topic,
            keywords=", ".join(keywords),
            context_data=context_data
        )
        
        system_prompt = "Eres un redactor deportivo experto y analista de datos. Escribe artículos de blog en formato Markdown. Idioma: Español."
        raw_content = await ai_engine.generate(prompt, system_prompt=system_prompt)
        
        # Extraer título: Intentar obtener la primera línea si no está vacía, sino usar el tópico
        lines = [line.strip() for line in raw_content.split('\n') if line.strip()]
        title = lines[0].replace('# ', '').replace('**', '') if lines else f"Análisis: {topic}"
        
        # Si el título es muy largo, usar el tópico
        if len(title) > 100:
            title = f"Análisis: {topic}"
            
        slug = re.sub(r'[^\w\s-]', '', title.lower()).replace(' ', '-')
        
        # Evitar slugs duplicados de forma simple
        stmt = select(BlogPost).where(BlogPost.slug == slug)
        existing = await db.execute(stmt)
        if existing.scalar_one_or_none():
            slug = f"{slug}-{int(datetime.now().timestamp())}"

        new_post = BlogPost(
            title=title,
            slug=slug,
            content=raw_content,
            excerpt=raw_content[:200] + "...",
            is_ai_generated=True,
            is_published=False,
            tags=keywords,
            meta_title=title[:60],
            meta_description=raw_content[:160]
        )
        
        db.add(new_post)
        await db.commit()
        await db.refresh(new_post)
        
        logger.info(f"Generated AI draft for topic: {topic} (ID: {new_post.id})")
        return new_post

    @staticmethod
    async def get_recent_posts(db: AsyncSession, limit: int = 5) -> List[BlogPost]:
        stmt = (
            select(BlogPost)
            .where(BlogPost.is_published == True)
            .order_by(desc(BlogPost.published_at))
            .limit(limit)
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def publish_post(db: AsyncSession, post_id: int) -> Optional[BlogPost]:
        stmt = select(BlogPost).where(BlogPost.id == post_id)
        result = await db.execute(stmt)
        post = result.scalar_one_or_none()
        
        if post:
            post.is_published = True
            post.published_at = datetime.utcnow()
            await db.commit()
            await db.refresh(post)
            return post
        return None

    @staticmethod
    async def get_trending_topics(db: AsyncSession) -> List[Dict[str, Any]]:
        """
        Sugiere temas para el blog basados en partidos de alto perfil próximos.
        Busca partidos con predicciones de alta confianza (> 75%).
        """
        stmt = (
            select(Match)
            .options(joinedload(Match.home_team), joinedload(Match.away_team))
            .join(Prediction)
            .where(Match.status == "scheduled")
            .where(Match.scheduled_at > datetime.utcnow())
            .where(Prediction.confidence_score > 0.50)
            .order_by(desc(Prediction.confidence_score))
            .limit(5)
        )
        
        result = await db.execute(stmt)
        matches = result.scalars().all()
        
        topics = []
        for m in matches:
            topics.append({
                "topic": f"Análisis Profundo: {m.home_team.name} vs {m.away_team.name} - ¿Quién domina los datos?",
                "keywords": [m.home_team.name, m.away_team.name, "Predicciones", "xG Analysis", "Ozmar Sport"],
                "match_id": m.id
            })
            
        # Fallback si no hay partidos suficientes
        if len(topics) < 3:
            topics.extend([
                {"topic": "Estrategias de Value Betting con Ozmar Sport", "keywords": ["Value Bets", "Bankroll", "IA"], "match_id": None},
                {"topic": "El Futuro de la IA en el Análisis de Fútbol", "keywords": ["Big Data", "Machine Learning", "Fútbol"], "match_id": None}
            ])
        
        return topics
            
    @staticmethod
    async def _build_match_context(db: AsyncSession, match: Match) -> str:
        """
        Construye una cadena de texto con el contexto estadístico de un partido.
        Incluye probabilidades de la IA, H2H y forma reciente de los equipos.
        """
        pred = match.prediction
        if not pred:
            return f"Partido: {match.home_team.name} vs {match.away_team.name}. Sin predicciones detalladas."

        context = f"""
PARTIDO: {match.home_team.name} vs {match.away_team.name}
LIGA: {match.competition.name}
FECHA: {match.scheduled_at.strftime('%d/%m/%Y %H:%M')}

PROBABILIDADES IA OZMAR SPORT:
- Victoria {match.home_team.name}: {(pred.home_win_prob or 0.0) * 100:.1f}%
- Empate: {(pred.draw_prob or 0.0) * 100:.1f}%
- Victoria {match.away_team.name}: {(pred.away_win_prob or 0.0) * 100:.1f}%
- Over 2.5 Goles: {(pred.over_25_prob or 0.0) * 100:.1f}%
- Ambos Anotan (BTTS): {(pred.btts_prob or 0.0) * 100:.1f}%

PREDICCIÓN TÉCNICA:
- Marcador Previsto: {pred.predicted_score_home or 0} - {pred.predicted_score_away or 0}
- Pick Recomendado: {pred.pick or "N/A"}
- Confianza del Modelo: {(pred.confidence_score or 0.0) * 100:.1f}%
- Valor Detectado (EV): {(pred.ev_value or 0.0) * 100:+.1f}%
"""
        
        # ─── Datos en tiempo real de LiveScore API ───
        try:
            ls_client = LiveScoreClient()
            
            # Helper para convertir IDs externos a int
            def safe_int(val):
                try: return int(val) if val else None
                except: return None

            h_ext_id = safe_int(match.home_team.external_id)
            a_ext_id = safe_int(match.away_team.external_id)
            comp_ext_id = safe_int(match.competition.external_id)

            # 1. Obtener H2H
            if h_ext_id and a_ext_id:
                h2h_res = await ls_client.get_h2h(h_ext_id, a_ext_id)
                if h2h_res and h2h_res.get('h2h'):
                    context += "\nÚLTIMOS ENFRENTAMIENTOS DIRECTOS (H2H):\n"
                    for h in h2h_res['h2h'][:5]:
                        date = h.get('date', 'N/A')
                        score = f"{h.get('home_name')} {h.get('score')} {h.get('away_name')}"
                        context += f"- {date}: {score}\n"
            
            # 2. Obtener forma reciente (Home)
            if h_ext_id:
                recent_h = await ls_client.get_team_recent_matches(h_ext_id, count=5)
                if recent_h:
                    context += f"\nFORMA RECIENTE {match.home_team.name.upper()}:\n"
                    for rh in recent_h:
                        date = rh.get('date', 'N/A')
                        score = f"{rh.get('home_name')} {rh.get('score')} {rh.get('away_name')}"
                        context += f"- {date}: {score}\n"

            # 3. Obtener forma reciente (Away)
            if a_ext_id:
                recent_a = await ls_client.get_team_recent_matches(a_ext_id, count=5)
                if recent_a:
                    context += f"\nFORMA RECIENTE {match.away_team.name.upper()}:\n"
                    for ra in recent_a:
                        date = ra.get('date', 'N/A')
                        score = f"{ra.get('home_name')} {ra.get('score')} {ra.get('away_name')}"
                        context += f"- {date}: {score}\n"
            
            # 4. Standings y Goleadores
            if comp_ext_id:
                # Standings
                standings_data = await ls_client.get_standings(comp_ext_id)
                if isinstance(standings_data, dict) and standings_data.get('table'):
                    table = standings_data['table']
                    context += f"\nCONTEXTO DE LIGA ({match.competition.name}):\n"
                    for s in table:
                        t_id = safe_int(s.get('team_id'))
                        if t_id in [h_ext_id, a_ext_id]:
                            context += f"- {s.get('name')}: Posición {s.get('rank')}, {s.get('points')} pts, Forma: {''.join(s.get('form', [])) if isinstance(s.get('form'), list) else s.get('form', 'N/A')}\n"
                
                # Top Scorers
                topscorers = await ls_client.get_topscorers(comp_ext_id)
                if topscorers and len(topscorers) > 0:
                    context += "\nMÁXIMOS GOLEADORES DE LA COMPETICIÓN:\n"
                    for ts in topscorers[:5]:
                        context += f"- {ts.get('player_name')} ({ts.get('team_name')}): {ts.get('goals')} goles\n"

            await ls_client.aclose()
        except Exception as e:
            logger.error(f"Error fetching LiveScore context for blog: {e}")
            context += "\n(Nota: Algunos datos históricos o de clasificación no pudieron ser cargados en tiempo real)\n"

        return context

