# backend/scripts/verify_seo.py
import asyncio
import json
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import async_session_maker
from app.services.seo_service import SEOService

async def verify_seo():
    print("--- Verificando SEOService ---")
    async with async_session_maker() as db:
        # 1. Probar sitemap
        print("\n[1] Sitemap XML (Vista previa):")
        sitemap = await SEOService.generate_sitemap_xml(db)
        print(sitemap[:500] + "...")
        
        # 2. Probar metadata de Home
        print("\n[2] Metadata Home (es):")
        home_seo = await SEOService.get_seo_package(db, "/")
        print(json.dumps(home_seo['metadata'], indent=2, ensure_ascii=False))
        
        # 3. Probar JSON-LD de un partido (si existe)
        from sqlalchemy import text
        result = await db.execute(text("SELECT id FROM matches LIMIT 1"))
        match_id = result.scalar()
        if match_id:
            print(f"\n[3] JSON-LD Partido ID {match_id}:")
            match_json_ld = await SEOService.get_match_json_ld(db, match_id)
            print(json.dumps(match_json_ld, indent=2, ensure_ascii=False))
            
            print(f"\n[4] FAQ JSON-LD Partido ID {match_id}:")
            faq_json_ld = await SEOService.get_faq_json_ld(db, match_id)
            print(json.dumps(faq_json_ld, indent=2, ensure_ascii=False))
        
        # 4. Probar JSON-LD de una liga (si existe)
        result_comp = await db.execute(text("SELECT id FROM competitions WHERE is_active = true LIMIT 1"))
        comp_id = result_comp.scalar()
        if comp_id:
            print(f"\n[5] JSON-LD Competición ID {comp_id}:")
            comp_json_ld = await SEOService.get_competition_json_ld(db, comp_id)
            print(json.dumps(comp_json_ld, indent=2, ensure_ascii=False))

        # 5. Probar JSON-LD de un equipo (si existe)
        result_team = await db.execute(text("SELECT id FROM teams LIMIT 1"))
        team_id = result_team.scalar()
        if team_id:
            print(f"\n[6] JSON-LD Equipo ID {team_id}:")
            team_json_ld = await SEOService.get_team_json_ld(db, team_id)
            print(json.dumps(team_json_ld, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    asyncio.run(verify_seo())
