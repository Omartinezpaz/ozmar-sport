import asyncio
import json
from app.services.livescore_client import LiveScoreClient
from app.config import settings

async def check_comps():
    client = LiveScoreClient()
    try:
        comps = await client.get_competitions()
        print(f"Total competitions found: {len(comps)}")
        
        target_ids = ["2021", "2012", "2019", "2002", "2015"]
        found = [c for c in comps if str(c.get('id')) in target_ids]
        
        print("Target IDs found in API:")
        print(json.dumps(found, indent=2))
        
        # Check first 5 comps to see structure
        print("\nStructure of first 5 comps:")
        print(json.dumps(comps[:5], indent=2))
        
    finally:
        await client.aclose()

if __name__ == "__main__":
    asyncio.run(check_comps())
