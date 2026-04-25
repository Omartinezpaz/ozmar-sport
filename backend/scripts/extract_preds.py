"""
Extrae TODAS las predicciones reales del día para generar el cuadro de seguimiento.
"""
import asyncio
from datetime import date
from sqlalchemy import text
from app.database import engine

async def main():
    today = date.today()
    
    async with engine.connect() as conn:
        res = await conn.execute(text("""
            SELECT c.name, t_home.name, t_away.name, 
                   p.pick, p.predicted_score_home, p.predicted_score_away, 
                   p.home_win_prob, p.draw_prob, p.away_win_prob,
                   p.confidence_score, p.confidence, p.odds_taken, p.ev_value,
                   m.status, m.score_home, m.score_away,
                   to_char(m.scheduled_at, 'HH24:MI') as hora
            FROM predictions p 
            JOIN matches m ON p.match_id = m.id 
            JOIN competitions c ON m.competition_id = c.id 
            JOIN teams t_home ON m.home_team_id = t_home.id 
            JOIN teams t_away ON m.away_team_id = t_away.id 
            WHERE m.scheduled_at::date = :today
              AND p.model_version = 'v2.1-real-odds'
            ORDER BY p.confidence_score DESC;
        """), {"today": today})
        
        rows = list(res)
        
        for row in rows:
            liga = row[0]
            local = row[1]
            visitante = row[2]
            pick = row[3] or "N/A"
            ps_h = row[4]
            ps_a = row[5]
            prob_h = row[6]
            prob_d = row[7]
            prob_a = row[8]
            conf = row[9]
            conf_txt = row[10]
            cuota = row[11]
            ev = row[12]
            status = row[13]
            score_h = row[14]
            score_a = row[15]
            hora = row[16]
            
            real_score = f"{score_h}-{score_a}" if status == "finished" else "Pendiente"
            acierto = ""
            if status == "finished" and score_h is not None and score_a is not None:
                if ps_h == score_h and ps_a == score_a:
                    acierto = "✅ Exacto"
                elif (ps_h > ps_a and score_h > score_a) or (ps_a > ps_h and score_a > score_h) or (ps_h == ps_a and score_h == score_a):
                    acierto = "✅ Dirección"
                else:
                    acierto = "❌ Fallo"
            
            print(f"ROW|{liga}|{hora}|{local}|{visitante}|{pick}|{ps_h}-{ps_a}|{prob_h:.0%}|{prob_d:.0%}|{prob_a:.0%}|{cuota:.2f}|{conf:.1f}%|{ev:+.3f}|{real_score}|{acierto}")

if __name__ == "__main__":
    asyncio.run(main())
