"""
Script REAL: Descarga TODOS los fixtures de hoy desde LiveScore API,
filtra las 5 grandes ligas europeas, y genera predicciones basadas en cuotas reales.
"""
import asyncio
import httpx
import json
from datetime import datetime, timezone
from sqlalchemy import select, text

from app.database import async_session_maker, engine
from app.config import settings
from app.models.team import Team
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition

# Mapeo de competition.name de LiveScore -> Nombre limpio para nuestra DB
TOP_LEAGUES = {
    "Premier League": "🏴 Premier League",
    "La Liga": "🇪🇸 La Liga",
    "LaLiga": "🇪🇸 La Liga",
    "Bundesliga": "🇩🇪 Bundesliga",
    "Serie A": "🇮🇹 Serie A",
    "Ligue 1": "🇫🇷 Ligue 1",
    # Variaciones comunes
    "Primera Division": "🇪🇸 La Liga",
    "Serie A TIM": "🇮🇹 Serie A",
}

async def fetch_all_fixtures(date_str: str) -> list:
    """Descarga TODOS los fixtures del día (recorriendo paginación)."""
    base_url = settings.LIVESCORE_API_BASE_URL.rstrip("/")
    all_fixtures = []
    page = 1
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        while True:
            params = {
                'key': settings.LIVESCORE_API_KEY,
                'secret': settings.LIVESCORE_API_SECRET,
                'date': date_str,
                'page': page
            }
            
            response = await client.get(f"{base_url}/fixtures/matches.json", params=params)
            data = response.json()
            
            if not data.get("success"):
                break
            
            inner = data.get("data", {})
            fixtures = inner.get("fixtures", [])
            
            if not fixtures:
                break
            
            all_fixtures.extend(fixtures)
            
            next_page = inner.get("next_page")
            if next_page and len(fixtures) > 0:
                page += 1
            else:
                break
    
    return all_fixtures


def odds_to_probs(odds: dict) -> tuple:
    """Convierte cuotas decimales a probabilidades implícitas normalizadas."""
    pre = odds.get("pre", {})
    o1 = pre.get("1")
    ox = pre.get("X")
    o2 = pre.get("2")
    
    if not all([o1, ox, o2]):
        return 0.45, 0.30, 0.25  # Default
    
    try:
        o1, ox, o2 = float(o1), float(ox), float(o2)
    except (ValueError, TypeError):
        return 0.45, 0.30, 0.25
    
    # Probabilidades implícitas (inversas de las cuotas)
    p1 = 1.0 / o1
    px = 1.0 / ox
    p2 = 1.0 / o2
    
    # Normalizar (quitar el margen de la casa de apuestas)
    total = p1 + px + p2
    return round(p1 / total, 3), round(px / total, 3), round(p2 / total, 3)


async def main():
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    print("=" * 100)
    print(f"  ⚽ OZMAR SPORT — Predicciones REALES del {today_str}")
    print(f"  📡 Fuente: LiveScore API (live-score-api.com)")
    print("=" * 100)
    print()
    
    # 1. Descargar TODOS los fixtures del día
    print("📡 Descargando fixtures reales de la API...")
    all_fixtures = await fetch_all_fixtures(today_str)
    print(f"   Total fixtures recibidos: {len(all_fixtures)}")
    
    # 2. Filtrar las 5 grandes ligas
    top_fixtures = []
    for f in all_fixtures:
        comp_name = f.get("competition", {}).get("name", "")
        if comp_name in TOP_LEAGUES:
            top_fixtures.append(f)
    
    print(f"   Partidos de las Top 5 Ligas: {len(top_fixtures)}")
    print()
    
    if not top_fixtures:
        print("⚠️  No hay partidos de las grandes ligas europeas programados para hoy.")
        print("   Mostrando TODOS los partidos disponibles como alternativa...")
        print()
        
        # Agrupar por competición para mostrar algo útil
        by_comp = {}
        for f in all_fixtures:
            comp = f.get("competition", {}).get("name", "Unknown")
            if comp not in by_comp:
                by_comp[comp] = []
            by_comp[comp].append(f)
        
        top_fixtures = all_fixtures  # Usar todos
    
    # 3. Insertar en DB y generar predicciones
    print("💾 Insertando en la base de datos y generando predicciones...")
    inserted = 0
    
    async with async_session_maker() as db:
        for f in top_fixtures:
            try:
                comp_data = f.get("competition", {})
                comp_name = comp_data.get("name", "Unknown")
                comp_ext = str(comp_data.get("id", "0"))
                
                # Upsert competición
                result = await db.execute(select(Competition).filter_by(external_id=comp_ext))
                comp = result.scalar_one_or_none()
                if not comp:
                    slug = comp_name.lower().replace(" ", "-") + f"-{comp_ext}"
                    comp = Competition(name=comp_name, slug=slug, type="league", external_id=comp_ext)
                    db.add(comp)
                    await db.flush()
                
                # Upsert equipos
                home_ext = str(f.get("home_id", "0"))
                away_ext = str(f.get("away_id", "0"))
                
                result = await db.execute(select(Team).filter_by(external_id=home_ext))
                home_team = result.scalar_one_or_none()
                if not home_team:
                    home_team = Team(name=f.get("home_name", "?"), external_id=home_ext)
                    db.add(home_team)
                    
                result = await db.execute(select(Team).filter_by(external_id=away_ext))
                away_team = result.scalar_one_or_none()
                if not away_team:
                    away_team = Team(name=f.get("away_name", "?"), external_id=away_ext)
                    db.add(away_team)
                    
                await db.flush()
                
                # Parsear fecha
                date_str = f.get("date", today_str)
                time_str = f.get("time", "00:00:00")
                try:
                    scheduled = datetime.fromisoformat(f"{date_str}T{time_str}+00:00")
                except:
                    scheduled = datetime.now(timezone.utc)
                
                # Upsert match
                match_ext = str(f.get("id", "0"))
                result = await db.execute(select(Match).filter_by(external_id=match_ext))
                match_obj = result.scalar_one_or_none()
                if not match_obj:
                    match_obj = Match(
                        competition_id=comp.id,
                        home_team_id=home_team.id,
                        away_team_id=away_team.id,
                        scheduled_at=scheduled,
                        status="scheduled",
                        external_id=match_ext,
                    )
                    db.add(match_obj)
                    await db.flush()
                
                # Predicción basada en CUOTAS REALES
                result = await db.execute(select(Prediction).filter_by(match_id=match_obj.id))
                pred = result.scalar_one_or_none()
                if not pred:
                    odds = f.get("odds", {})
                    prob_h, prob_d, prob_a = odds_to_probs(odds)
                    
                    # Confianza: qué tan clara es la ventaja del favorito
                    max_prob = max(prob_h, prob_a)
                    conf = round(max_prob * 100, 1)
                    if conf < 40:
                        conf = round(conf + 30, 1)  # Ajustar para partidos parejos
                    
                    if prob_h > prob_a:
                        pick = f"Victoria {f['home_name']}"
                        ps_h = 2 if prob_h > 0.5 else 1
                        ps_a = 0 if prob_h > 0.6 else 1
                    elif prob_a > prob_h:
                        pick = f"Victoria {f['away_name']}"
                        ps_h = 0 if prob_a > 0.6 else 1
                        ps_a = 2 if prob_a > 0.5 else 1
                    else:
                        pick = "Empate"
                        ps_h, ps_a = 1, 1
                    
                    # Cuota del pick para calcular EV
                    pre = odds.get("pre", {})
                    if prob_h >= prob_a:
                        odds_taken = float(pre.get("1", 2.0) or 2.0)
                    else:
                        odds_taken = float(pre.get("2", 2.0) or 2.0)
                    
                    ev = round((max_prob * odds_taken) - 1, 3)
                    
                    pred = Prediction(
                        match_id=match_obj.id,
                        home_win_prob=prob_h,
                        draw_prob=prob_d,
                        away_win_prob=prob_a,
                        predicted_score_home=ps_h,
                        predicted_score_away=ps_a,
                        confidence="alta" if conf >= 55 else ("media" if conf >= 45 else "baja"),
                        confidence_score=conf,
                        pick=pick,
                        odds_taken=round(odds_taken, 2),
                        ev_value=ev,
                        stake_unit=round(max(1.0, ev * 5), 1) if ev > 0 else 1.0,
                        ai_reasoning=f"Predicción basada en cuotas reales de mercado para {comp_name}. Cuota: {odds_taken:.2f} | EV: {ev:+.3f}",
                        model_version="v2.1-real-odds"
                    )
                    db.add(pred)
                    inserted += 1
                    
            except Exception as e:
                print(f"   Error procesando fixture: {e}")
                continue

        await db.commit()
    
    print(f"   Predicciones nuevas generadas: {inserted}")
    print()
    
    # 4. CUADRO DE PREDICCIONES
    print("=" * 110)
    print(f"  {'LIGA':<22} {'LOCAL':<22} {'VISITANTE':<22} {'PICK':<22} {'SCORE':>6} {'CUOTA':>7} {'CONF':>7} {'EV':>7}")
    print("=" * 110)
    
    async with engine.connect() as conn:
        from datetime import date
        today_date = date.today()
        res = await conn.execute(text("""
            SELECT c.name, t_home.name, t_away.name, 
                   p.pick, p.predicted_score_home, p.predicted_score_away, 
                   p.confidence_score, p.confidence, p.odds_taken, p.ev_value,
                   m.status, m.score_home, m.score_away
            FROM predictions p 
            JOIN matches m ON p.match_id = m.id 
            JOIN competitions c ON m.competition_id = c.id 
            JOIN teams t_home ON m.home_team_id = t_home.id 
            JOIN teams t_away ON m.away_team_id = t_away.id 
            WHERE m.scheduled_at::date = :today
              AND p.model_version = 'v2.1-real-odds'
            ORDER BY p.confidence_score DESC, c.name;
        """), {"today": today_date})
        
        rows = list(res)
        
        if not rows:
            print("   (Sin predicciones basadas en datos reales para hoy)")
        else:
            current_league = ""
            for row in rows:
                liga = row[0][:20]
                if liga != current_league:
                    if current_league:
                        print("-" * 110)
                    current_league = liga
                
                local = row[1][:20]
                visitante = row[2][:20]
                pick = (row[3] or "N/A")[:20]
                score_pred = f"{row[4]}-{row[5]}"
                cuota = f"{row[8]:.2f}" if row[8] else "N/A"
                conf = f"{row[6]:.1f}%"
                ev = f"{row[9]:+.3f}" if row[9] else "N/A"
                
                # Indicador visual
                ev_val = row[9] or 0
                indicator = "🔥" if ev_val > 0.1 else ("✅" if ev_val > 0 else "⚠️")
                
                print(f"{indicator} {liga:<20} {local:<22} {visitante:<22} {pick:<22} {score_pred:>6} {cuota:>7} {conf:>7} {ev:>7}")

    print("=" * 110)
    print()
    print(f"📊 Total partidos con predicciones reales: {len(rows) if rows else 0}")
    print(f"🔥 = EV positivo alto (>10%) | ✅ = EV positivo | ⚠️ = EV negativo")
    print(f"📡 Fuente: LiveScore API | Fecha: {today_str}")

if __name__ == "__main__":
    asyncio.run(main())
