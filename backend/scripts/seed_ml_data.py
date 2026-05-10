import random
import sys
import os
from datetime import datetime, timedelta, timezone

# Asegurar que el path incluya el directorio raíz del backend
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.database import get_db_pool, get_db_connection

def seed_ml_history():
    pool = get_db_pool()
    with get_db_connection(pool) as conn:
        with conn.cursor() as cur:
            # Limpiar datos previos de prueba
            print("Limpiando tablas de ML...")
            cur.execute("DELETE FROM ml_training_features")
            cur.execute("DELETE FROM ml_match_history")
            
            print("Insertando 100 partidos en ml_match_history...")
            
            # Manchester City (171) vs Arsenal FC (172)
            team_ids = [171, 172]
            
            now = datetime.now(timezone.utc)
            for i in range(100):
                match_date = now - timedelta(days=i + 1)
                home_id, away_id = (team_ids[0], team_ids[1]) if i % 2 == 0 else (team_ids[1], team_ids[0])
                
                # Simular scores coherentes con la calidad de los equipos
                if home_id == 171: # City en casa
                    h_score, a_score = random.randint(1, 4), random.randint(0, 2)
                else: # Arsenal en casa
                    h_score, a_score = random.randint(1, 3), random.randint(0, 3)
                
                # Simular features estadísticas
                h_avg_gf = round(random.uniform(1.8, 2.8) if home_id == 171 else random.uniform(1.5, 2.2), 2)
                a_avg_gf = round(random.uniform(1.8, 2.8) if away_id == 171 else random.uniform(1.5, 2.2), 2)
                h_avg_ga = round(random.uniform(0.6, 1.2), 2)
                a_avg_ga = round(random.uniform(0.8, 1.4), 2)
                
                # Simular forma reciente (W=Win, D=Draw, L=Loss)
                h_form = "".join(random.choices("WDL", weights=[0.6, 0.2, 0.2], k=5))
                a_form = "".join(random.choices("WDL", weights=[0.5, 0.3, 0.2], k=5))
                
                # Simular cuotas de mercado
                h_odds = 1.6 + random.random() if home_id == 171 else 2.1 + random.random()
                a_odds = 3.5 + random.random() if home_id == 171 else 2.8 + random.random()
                d_odds = 3.2 + random.random()
                
                query = """
                    INSERT INTO ml_match_history (
                        match_id, home_team_id, away_team_id, match_date,
                        home_score, away_score, home_xg, away_xg,
                        home_avg_gf, away_avg_gf, home_avg_ga, away_avg_ga,
                        home_form, away_form, home_odds, away_odds, draw_odds,
                        days_rest_home, days_rest_away, is_derby
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    )
                """
                cur.execute(query, (
                    20000 + i, home_id, away_id, match_date,
                    h_score, a_score, float(h_score) * 0.9, float(a_score) * 0.9,
                    h_avg_gf, a_avg_gf, h_avg_ga, a_avg_ga,
                    h_form, a_form, h_odds, a_odds, d_odds,
                    random.randint(3, 7), random.randint(3, 7),
                    True # Es un City vs Arsenal, se considera derby/clásico
                ))
            
            conn.commit()
            print("✅ Seeding de ml_match_history completado con 100 registros.")

if __name__ == "__main__":
    seed_ml_history()
