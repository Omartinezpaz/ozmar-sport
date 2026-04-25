import asyncio
from sqlalchemy import select, update
from app.database import async_session_maker
from app.models import Competition, Match

async def cleanup_unknown_comps():
    async with async_session_maker() as db:
        # Buscar competiciones "Unknown"
        stmt = select(Competition).where(Competition.name.like("Unknown%"))
        result = await db.execute(stmt)
        unknown_comps = result.scalars().all()
        
        print(f"Encontradas {len(unknown_comps)} competiciones Unknown.")
        
        for comp in unknown_comps:
            # Buscar el nombre real en los partidos vinculados
            stmt_match = select(Match.raw_data).where(Match.competition_id == comp.id).limit(1)
            match_res = await db.execute(stmt_match)
            raw_data = match_res.scalar_one_or_none()
            
            if raw_data:
                # Intentar extraer nombre
                real_name = (
                    raw_data.get("competition_name") or 
                    raw_data.get("league", {}).get("name") or 
                    raw_data.get("competition", {}).get("name") or
                    raw_data.get("league_name")
                )
                
                if real_name and "Unknown" not in real_name:
                    print(f"Actualizando {comp.name} -> {real_name} (ID: {comp.external_id})")
                    comp.name = real_name
                    base_slug = real_name.lower().replace(" ", "-").replace("/", "-")
                    comp.slug = f"{base_slug}-{comp.external_id}"
        
        await db.commit()
        print("Limpieza completada.")

if __name__ == "__main__":
    asyncio.run(cleanup_unknown_comps())
