import asyncio
import os
import sys

# Añadir el directorio raíz al path para importar app
sys.path.append(os.path.abspath('ozmar-sport/backend'))

from sqlalchemy import select
from app.database import async_session_maker
from app.models.team import Team

async def check_teams():
    # ... (rest of the list)
    teams_to_check = [
        "MEX", "USA", "CAN", "PAN", "ARG", "ESP", "FRA", "BRA",
        "ENG", "GER", "ITA", "POR", "URU", "COL", "BEL", "NED",
        "MAR", "JPN", "KOR", "SEN", "CRO", "DEN", "SUI", "AUT",
        "ECU", "CHI", "PAR", "PER", "NGA", "EGY", "ALG", "GHA",
        "AUS", "KSA", "IRN", "IRQ", "NOR", "SWE", "POL", "UKR",
        "CRC", "JAM", "HON", "SLV", "SRB", "TUR", "GRE", "CZE"
    ]
    
    async with async_session_maker() as session:
        print(f"Checking {len(teams_to_check)} teams...")
        found = []
        missing = []
        
        for code in teams_to_check:
            stmt = select(Team).where(Team.external_id == code)
            result = await session.execute(stmt)
            team = result.scalar_one_or_none()
            if team:
                found.append(code)
            else:
                missing.append(code)
        
        print(f"Found: {len(found)}")
        print(f"Missing: {len(missing)}")
        if missing:
            print(f"Missing codes: {missing}")

if __name__ == "__main__":
    asyncio.run(check_teams())
