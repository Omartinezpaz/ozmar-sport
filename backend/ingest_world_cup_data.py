import asyncio
import os
import sys

from sqlalchemy import select
from app.database import async_session_maker
from app.models.competition import Competition
from app.models.team import Team
from app.models.country import Country

# Data from world-cup-data.ts
WORLD_CUP_2026_GROUPS = [
    {
        "id": "A",
        "name": "Grupo A",
        "teams": [
            {"id": "MEX", "name": "México", "flag": "🇲🇽", "confederation": "CONCACAF"},
            {"id": "USA", "name": "Estados Unidos", "flag": "🇺🇸", "confederation": "CONCACAF"},
            {"id": "CAN", "name": "Canadá", "flag": "🇨🇦", "confederation": "CONCACAF"},
            {"id": "PAN", "name": "Panamá", "flag": "🇵🇦", "confederation": "CONCACAF"},
        ]
    },
    {
        "id": "B",
        "name": "Grupo B",
        "teams": [
            {"id": "ARG", "name": "Argentina", "flag": "🇦🇷", "confederation": "CONMEBOL"},
            {"id": "ESP", "name": "España", "flag": "🇪🇸", "confederation": "UEFA"},
            {"id": "FRA", "name": "Francia", "flag": "🇫🇷", "confederation": "UEFA"},
            {"id": "BRA", "name": "Brasil", "flag": "🇧🇷", "confederation": "CONMEBOL"},
        ]
    },
    {
        "id": "C",
        "name": "Grupo C",
        "teams": [
            {"id": "ENG", "name": "Inglaterra", "flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "confederation": "UEFA"},
            {"id": "GER", "name": "Alemania", "flag": "🇩🇪", "confederation": "UEFA"},
            {"id": "ITA", "name": "Italia", "flag": "🇮🇹", "confederation": "UEFA"},
            {"id": "POR", "name": "Portugal", "flag": "🇵🇹", "confederation": "UEFA"},
        ]
    },
    {
        "id": "D",
        "name": "Grupo D",
        "teams": [
            {"id": "URU", "name": "Uruguay", "flag": "🇺🇾", "confederation": "CONMEBOL"},
            {"id": "COL", "name": "Colombia", "flag": "🇨🇴", "confederation": "CONMEBOL"},
            {"id": "BEL", "name": "Bélgica", "flag": "🇧🇪", "confederation": "UEFA"},
            {"id": "NED", "name": "Países Bajos", "flag": "🇳🇱", "confederation": "UEFA"},
        ]
    },
    {
        "id": "E",
        "name": "Grupo E",
        "teams": [
            {"id": "MAR", "name": "Marruecos", "flag": "🇲🇦", "confederation": "CAF"},
            {"id": "JPN", "name": "Japón", "flag": "🇯🇵", "confederation": "AFC"},
            {"id": "KOR", "name": "Corea del Sur", "flag": "🇰🇷", "confederation": "AFC"},
            {"id": "SEN", "name": "Senegal", "flag": "🇸🇳", "confederation": "CAF"},
        ]
    },
    {
        "id": "F",
        "name": "Grupo F",
        "teams": [
            {"id": "CRO", "name": "Croacia", "flag": "🇭🇷", "confederation": "UEFA"},
            {"id": "DEN", "name": "Dinamarca", "flag": "🇩🇰", "confederation": "UEFA"},
            {"id": "SUI", "name": "Suiza", "flag": "🇨🇭", "confederation": "UEFA"},
            {"id": "AUT", "name": "Austria", "flag": "🇦🇹", "confederation": "UEFA"},
        ]
    },
    {
        "id": "G",
        "name": "Grupo G",
        "teams": [
            {"id": "ECU", "name": "Ecuador", "flag": "🇪🇨", "confederation": "CONMEBOL"},
            {"id": "CHI", "name": "Chile", "flag": "🇨🇱", "confederation": "CONMEBOL"},
            {"id": "PAR", "name": "Paraguay", "flag": "🇵🇾", "confederation": "CONMEBOL"},
            {"id": "PER", "name": "Perú", "flag": "🇵🇪", "confederation": "CONMEBOL"},
        ]
    },
    {
        "id": "H",
        "name": "Grupo H",
        "teams": [
            {"id": "NGA", "name": "Nigeria", "flag": "🇳🇬", "confederation": "CAF"},
            {"id": "EGY", "name": "Egipto", "flag": "🇪🇬", "confederation": "CAF"},
            {"id": "ALG", "name": "Argelia", "flag": "🇩🇿", "confederation": "CAF"},
            {"id": "GHA", "name": "Ghana", "flag": "🇬🇭", "confederation": "CAF"},
        ]
    },
    {
        "id": "I",
        "name": "Grupo I",
        "teams": [
            {"id": "AUS", "name": "Australia", "flag": "🇦🇺", "confederation": "AFC"},
            {"id": "KSA", "name": "Arabia Saudita", "flag": "🇸🇦", "confederation": "AFC"},
            {"id": "IRN", "name": "Irán", "flag": "🇮🇷", "confederation": "AFC"},
            {"id": "IRQ", "name": "Irak", "flag": "🇮🇶", "confederation": "AFC"},
        ]
    },
    {
        "id": "J",
        "name": "Grupo J",
        "teams": [
            {"id": "NOR", "name": "Noruega", "flag": "🇳🇴", "confederation": "UEFA"},
            {"id": "SWE", "name": "Suecia", "flag": "🇸🇪", "confederation": "UEFA"},
            {"id": "POL", "name": "Polonia", "flag": "🇵🇱", "confederation": "UEFA"},
            {"id": "UKR", "name": "Ucrania", "flag": "🇺🇦", "confederation": "UEFA"},
        ]
    },
    {
        "id": "K",
        "name": "Grupo K",
        "teams": [
            {"id": "CRC", "name": "Costa Rica", "flag": "🇨🇷", "confederation": "CONCACAF"},
            {"id": "JAM", "name": "Jamaica", "flag": "🇯🇲", "confederation": "CONCACAF"},
            {"id": "HON", "name": "Honduras", "flag": "🇭🇳", "confederation": "CONCACAF"},
            {"id": "SLV", "name": "El Salvador", "flag": "🇸🇻", "confederation": "CONCACAF"},
        ]
    },
    {
        "id": "L",
        "name": "Grupo L",
        "teams": [
            {"id": "SRB", "name": "Serbia", "flag": "🇷🇸", "confederation": "UEFA"},
            {"id": "TUR", "name": "Turquía", "flag": "🇹🇷", "confederation": "UEFA"},
            {"id": "GRE", "name": "Grecia", "flag": "🇬🇷", "confederation": "UEFA"},
            {"id": "CZE", "name": "Rep. Checa", "flag": "🇨🇿", "confederation": "UEFA"},
        ]
    },
]

async def ingest():
    async with async_session_maker() as session:
        # 1. Ensure Competition exists
        stmt = select(Competition).where(Competition.external_id == "fifa_world_cup_2026")
        result = await session.execute(stmt)
        comp = result.scalar_one_or_none()
        
        if not comp:
            print("Creating FIFA World Cup 2026 competition...")
            comp = Competition(
                external_id="fifa_world_cup_2026",
                name="FIFA World Cup 2026",
                slug="fifa-world-cup-2026",
                type="cup",
                is_active=True
            )
            session.add(comp)
            await session.flush()
        else:
            print("Competition already exists.")

        # 2. Ensure Teams exist
        for group in WORLD_CUP_2026_GROUPS:
            for team_data in group["teams"]:
                code = team_data["id"]
                name = team_data["name"]
                
                stmt = select(Team).where(Team.external_id == code)
                result = await session.execute(stmt)
                team = result.scalar_one_or_none()
                
                if not team:
                    print(f"Creating team: {name} ({code})...")
                    team = Team(
                        external_id=code,
                        name=name,
                        short_name=code,
                        slug=name.lower().replace(" ", "-"),
                        elo_rating=1600.0  # Base ELO for WC teams
                    )
                    session.add(team)
                else:
                    # Update name if different
                    if team.name != name:
                        team.name = name
                        print(f"Updated team name: {code} -> {name}")
        
        await session.commit()
        print("Ingestion complete.")

if __name__ == "__main__":
    asyncio.run(ingest())
