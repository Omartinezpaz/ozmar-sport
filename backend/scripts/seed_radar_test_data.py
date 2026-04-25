"""
Genera 50 value bets de prueba con distribución realista para validar filtros del Radar Pro.
Uso: docker exec -e PYTHONPATH=/app ozmar_backend python /app/scripts/seed_radar_test_data.py
"""
import asyncio
import uuid
import random
from datetime import datetime, timedelta
from sqlalchemy import text
from app.database import async_session_maker

LEAGUES = ["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1", "MLS", "Brasileirão"]
PICKS = ["Home Win", "Draw", "Away Win", "Over 2.5", "BTTS", "Home -0.5 AH"]

async def seed_radar():
    async with async_session_maker() as db:
        # 1. Crear un escaneo de prueba
        scan_id_res = await db.execute(text("""
            INSERT INTO value_bet_scans (scan_timestamp, total_predictions_checked, value_bets_found, alerts_sent, avg_ev, execution_time_ms)
            VALUES (NOW(), 500, 50, 0, 0.12, 1250) RETURNING id
        """))
        scan_id = scan_id_res.scalar()
        
        # 2. Limpiar datos de prueba previos
        await db.execute(text("DELETE FROM detected_value_bets WHERE status = 'test_seed'"))
        await db.commit()

        rows = []
        for i in range(50):
            league = random.choice(LEAGUES)
            ev = round(random.uniform(0.01, 0.22), 3)  # 1% a 22%
            odds = round(random.uniform(1.35, 3.80), 2)
            lineup = random.random() > 0.4  # ~60% confirmados
            kickoff = datetime.utcnow() + timedelta(hours=random.randint(2, 72))
            
            home, away = random.sample(["Real Madrid", "Barcelona", "Man City", "Liverpool", "Bayern", "Inter", "PSG", "Boca", "River", "Flamengo"], 2)
            
            rows.append({
                "scan_id": scan_id,
                "match_name": f"{home} vs {away}",
                "league": league,
                "market_type": "1X2",
                "selected_outcome": random.choice(PICKS),
                "ia_probability": (ev + 1) / odds, # Simulación
                "calculated_ev": ev,
                "market_odds": odds,
                "liquidity_score": 1.0,
                "lineup_confirmed": lineup,
                "status": "test_seed",
                "kickoff": kickoff,
                "created_at": datetime.utcnow()
            })

        # Inserción masiva optimizada
        insert_sql = text("""
            INSERT INTO detected_value_bets 
            (scan_id, match_name, league, market_type, selected_outcome, ia_probability, calculated_ev, market_odds, 
             liquidity_score, lineup_confirmed, status, kickoff, created_at)
            VALUES (:scan_id, :match_name, :league, :market_type, :selected_outcome, :ia_probability, :calculated_ev, 
                    :market_odds, :liquidity_score, :lineup_confirmed, :status, :kickoff, :created_at)
        """)
        
        await db.execute(insert_sql, rows)
        await db.commit()
        
        print(f"✅ {len(rows)} Value Bets de prueba insertados correctamente (Scan ID: {scan_id}).")
        print("🎯 Ve a /dashboard/value-bets y prueba los filtros: EV > 8%, Odds > 2.0, Liga: La Liga, Alineación: ON")

if __name__ == "__main__":
    asyncio.run(seed_radar())
