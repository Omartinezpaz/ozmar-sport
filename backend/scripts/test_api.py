import httpx
import asyncio
import os
from dotenv import load_dotenv

# Cargar .env de la raíz
load_dotenv()

async def test_api():
    base_url = "https://livescore-api.com/api-client"
    key = os.getenv("LIVESCORE_API_KEY", "A73O1y6tSTnvKfzt")
    secret = os.getenv("LIVESCORE_API_SECRET", "JyqpQSMMkPGKuMx4TATU80o1TMxD167L")
    
    endpoints = [
        "leagues/list.json",
        "competitions/list.json",
        "scores/live.json",
        "fixtures/matches.json",
        "scores/history.json",
        "teams/list.json"
    ]
    
    async with httpx.AsyncClient(timeout=10.0) as client:
        for ep in endpoints:
            url = f"{base_url}/{ep}"
            params = {'key': key, 'secret': secret}
            if ep == "teams/list.json":
                params['competition_id'] = '2' # Premier League usually
                
            print(f"Testing {url}...")
            try:
                resp = await client.get(url, params=params)
                print(f"  Status: {resp.status_code}")
                try:
                    data = resp.json()
                    success = data.get("success", "N/A")
                    print(f"  Success: {success}")
                    if not success or success == "N/A":
                        print(f"  Error: {data.get('error')}")
                except:
                    print(f"  Body (first 100 chars): {resp.text[:100]}")
            except Exception as e:
                print(f"  Request failed: {e}")
            print("-" * 30)

if __name__ == "__main__":
    asyncio.run(test_api())
