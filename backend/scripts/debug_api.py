"""
Debug: Ver la estructura JSON real que devuelve LiveScore API.
"""
import asyncio
import httpx
import json
from datetime import datetime, timezone
from app.config import settings

async def main():
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    base_url = settings.LIVESCORE_API_BASE_URL.rstrip("/")
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        # Probar fixtures
        url = f"{base_url}/fixtures/matches.json"
        params = {
            'key': settings.LIVESCORE_API_KEY,
            'secret': settings.LIVESCORE_API_SECRET,
            'date': today_str
        }
        
        print(f"URL: {url}")
        print(f"Fecha: {today_str}")
        print()
        
        response = await client.get(url, params=params)
        data = response.json()
        
        # Mostrar keys del JSON raíz
        print(f"Status Code: {response.status_code}")
        print(f"Root keys: {list(data.keys()) if isinstance(data, dict) else type(data)}")
        print()
        
        # Navegar hasta los partidos
        if "data" in data:
            inner = data["data"]
            print(f"data keys: {list(inner.keys()) if isinstance(inner, dict) else type(inner)}")
            if isinstance(inner, dict) and "fixtures" in inner:
                fixtures = inner["fixtures"]
                print(f"Total fixtures: {len(fixtures)}")
                if fixtures:
                    print()
                    print("=== ESTRUCTURA DE UN PARTIDO (Primer fixture) ===")
                    print(json.dumps(fixtures[0], indent=2, ensure_ascii=False))
                    print()
                    print("=== SEGUNDO FIXTURE ===")
                    if len(fixtures) > 1:
                        print(json.dumps(fixtures[1], indent=2, ensure_ascii=False))
            elif isinstance(inner, dict) and "match" in inner:
                matches = inner["match"]
                print(f"Total matches: {len(matches)}")
                if matches:
                    print()
                    print("=== ESTRUCTURA DE UN PARTIDO ===")
                    print(json.dumps(matches[0], indent=2, ensure_ascii=False))
            elif isinstance(inner, list) and inner:
                print(f"Total items: {len(inner)}")
                print(json.dumps(inner[0], indent=2, ensure_ascii=False))
        elif isinstance(data, dict):
            # Tal vez los matches están directamente en el root
            for k in ["match", "fixtures", "matches"]:
                if k in data:
                    items = data[k]
                    print(f"Total {k}: {len(items)}")
                    if items:
                        print(json.dumps(items[0], indent=2, ensure_ascii=False))
                    break
            else:
                print("Estructura no reconocida. Dump completo (primeros 3000 chars):")
                print(json.dumps(data, indent=2, ensure_ascii=False)[:3000])

if __name__ == "__main__":
    asyncio.run(main())
