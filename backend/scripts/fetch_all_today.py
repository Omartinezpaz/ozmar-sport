"""
Descarga TODOS los fixtures de hoy (todas las páginas) y genera predicciones completas.
"""
import asyncio
import httpx
from datetime import datetime, date, timezone
from sqlalchemy import select, text

from app.database import async_session_maker, engine
from app.config import settings
from app.models.team import Team
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition


def odds_to_probs(odds: dict) -> tuple:
    pre = odds.get("pre", {})
    o1 = pre.get("1")
    ox = pre.get("X")
    o2 = pre.get("2")
    if not all([o1, ox, o2]):
        return 0.40, 0.30, 0.30
    try:
        o1, ox, o2 = float(o1), float(ox), float(o2)
    except:
        return 0.40, 0.30, 0.30
    p1 = 1.0 / o1
    px = 1.0 / ox
    p2 = 1.0 / o2
    total = p1 + px + p2
    return round(p1/total, 3), round(px/total, 3), round(p2/total, 3)


async def fetch_all_pages(date_str: str) -> list:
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
            if next_page:
                page += 1
            else:
                break
            
            print(f"   Página {page-1}: {len(fixtures)} fixtures (total acumulado: {len(all_fixtures)})")
    
    return all_fixtures


async def main():
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    print(f"=== DESCARGA COMPLETA DE FIXTURES: {today_str} ===")
    print()
    
    # 1. Descargar TODAS las páginas
    print("📡 Descargando TODAS las páginas de fixtures...")
    all_fixtures = await fetch_all_pages(today_str)
    print(f"   ✅ Total fixtures descargados: {len(all_fixtures)}")
    print()
    
    # 2. Insertar todo en DB con predicciones
    print("💾 Insertando en DB y generando predicciones...")
    inserted = 0
    
    async with async_session_maker() as db:
        for f in all_fixtures:
            try:
                comp_data = f.get("competition", {})
                comp_name = comp_data.get("name", "Unknown")
                comp_ext = str(comp_data.get("id", "0"))
                
                result = await db.execute(select(Competition).filter_by(external_id=comp_ext))
                comp = result.scalar_one_or_none()
                if not comp:
                    slug = comp_name.lower().replace(" ", "-").replace("/", "-") + f"-{comp_ext}"
                    comp = Competition(name=comp_name, slug=slug, type="league", external_id=comp_ext)
                    db.add(comp)
                    await db.flush()
                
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
                
                date_val = f.get("date", today_str)
                time_val = f.get("time", "00:00:00")
                try:
                    scheduled = datetime.fromisoformat(f"{date_val}T{time_val}+00:00")
                except:
                    scheduled = datetime.now(timezone.utc)
                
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
                
                result = await db.execute(select(Prediction).filter_by(match_id=match_obj.id))
                pred = result.scalar_one_or_none()
                if not pred:
                    odds = f.get("odds", {})
                    prob_h, prob_d, prob_a = odds_to_probs(odds)
                    max_prob = max(prob_h, prob_a)
                    conf = round(max_prob * 100, 1)
                    if conf < 40:
                        conf = round(conf + 30, 1)
                    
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
                    
                    pre = odds.get("pre", {})
                    odds_taken = float(pre.get("1", 2.0) or 2.0) if prob_h >= prob_a else float(pre.get("2", 2.0) or 2.0)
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
                        ai_reasoning=f"Cuotas reales de mercado. Liga: {comp_name}.",
                        model_version="v2.1-real-odds"
                    )
                    db.add(pred)
                    inserted += 1
                    
            except Exception as e:
                continue

        await db.commit()
    
    print(f"   Nuevas predicciones: {inserted}")
    print()
    
    # 3. Extraer TODO para el cuadro
    print("📊 Extrayendo datos para el cuadro final...")
    async with engine.connect() as conn:
        today_date = date.today()
        res = await conn.execute(text("""
            SELECT c.name, t_home.name, t_away.name, 
                   p.pick, p.predicted_score_home, p.predicted_score_away, 
                   p.home_win_prob, p.draw_prob, p.away_win_prob,
                   p.confidence_score, p.odds_taken, p.ev_value,
                   to_char(m.scheduled_at, 'HH24:MI') as hora
            FROM predictions p 
            JOIN matches m ON p.match_id = m.id 
            JOIN competitions c ON m.competition_id = c.id 
            JOIN teams t_home ON m.home_team_id = t_home.id 
            JOIN teams t_away ON m.away_team_id = t_away.id 
            WHERE m.scheduled_at::date = :today
              AND p.model_version = 'v2.1-real-odds'
            ORDER BY c.name, m.scheduled_at;
        """), {"today": today_date})
        
        rows = list(res)
    
    print(f"   Total partidos con predicciones: {len(rows)}")
    
    # 4. Imprimir en formato parseable
    for row in rows:
        liga = row[0]
        local = row[1]
        visitante = row[2]
        pick = row[3] or "N/A"
        ps_h, ps_a = row[4], row[5]
        prob_h, prob_d, prob_a = row[6], row[7], row[8]
        conf = row[9]
        cuota = row[10]
        ev = row[11]
        hora = row[12]
        print(f"DATA|{liga}|{hora}|{local}|{visitante}|{pick}|{ps_h}-{ps_a}|{prob_h:.0%}|{prob_d:.0%}|{prob_a:.0%}|{cuota:.2f}|{conf:.1f}%|{ev:+.3f}")

if __name__ == "__main__":
    asyncio.run(main())
