import asyncio
from sqlalchemy import text
from app.database import engine

async def fetch():
    async with engine.connect() as conn:
        res = await conn.execute(text("""
            SELECT c.name as liga, t_home.name as local, t_away.name as visitante, 
                   p.pick, p.predicted_score_home, p.predicted_score_away, p.confidence_score 
            FROM predictions p 
            JOIN matches m ON p.match_id = m.id 
            JOIN competitions c ON m.competition_id = c.id 
            JOIN teams t_home ON m.home_team_id = t_home.id 
            JOIN teams t_away ON m.away_team_id = t_away.id 
            WHERE m.status = 'scheduled' AND c.name IN ('Premier League', 'La Liga', 'Bundesliga', 'Serie A')
            ORDER BY c.name, m.scheduled_at;
        """))
        print("Liga|Local|Visitante|Pick|Score|Confianza")
        for row in res:
            print(f"{row[0]}|{row[1]}|{row[2]}|{row[3]}|{row[4]}-{row[5]}|{row[6]:.1f}%")

if __name__ == "__main__":
    asyncio.run(fetch())
