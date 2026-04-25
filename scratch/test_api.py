import httpx
import asyncio
import json

async def test():
    key = "A73O1y6tSTnvKfzt"
    secret = "JyqpQSMMkPGKuMx4TATU80o1TMxD167L"
    url = f"https://livescore-api.com/api-client/fixtures/matches.json?key={key}&secret={secret}"
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
        data = resp.json()
        fixtures = data.get('data', {}).get('fixtures', [])
        print(f"Fixtures found for today: {len(fixtures)}")
        if fixtures:
            print("First fixture details:", json.dumps(fixtures[0], indent=2))

asyncio.run(test())
