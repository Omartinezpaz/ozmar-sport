# backend/app/scripts/probe_api.py
import asyncio
import httpx
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.config import settings

async def probe():
    endpoints = [
        "odds/list.json",
        "matches/odds.json",
        "scores/odds.json",
        "fixtures/odds.json",
        "betting/odds.json"
    ]
    
    async with httpx.AsyncClient() as client:
        for ep in endpoints:
            url = f"{settings.LIVESCORE_API_BASE_URL}/{ep}"
            params = {
                'key': settings.LIVESCORE_API_KEY,
                'secret': settings.LIVESCORE_API_SECRET,
                'match_id': '1' # Dummy
            }
            try:
                resp = await client.get(url, params=params)
                print(f"Endpoint: {ep} -> Status: {resp.status_code}")
                if resp.status_code == 200:
                    print(f"   Response: {resp.text[:100]}")
                else:
                    print(f"   Error: {resp.text[:100]}")
            except Exception as e:
                print(f"Endpoint: {ep} -> Exception: {e}")

if __name__ == "__main__":
    asyncio.run(probe())
