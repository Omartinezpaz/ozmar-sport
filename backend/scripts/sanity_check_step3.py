import asyncio
from app.database import async_session_maker
from app.tasks.audit_tasks import run_audit_logic
from sqlalchemy import text, select

async def sanity_check_audit():
    print("🔍 [PASO 3] Probando Auditoría + Vista Materializada...")
    async with async_session_maker() as db:
        # 1. Ejecutar auditoría
        # Ya hay datos del paso anterior (seed) que deberían ser auditados
        count = await run_audit_logic()
        print(f"Predicciones auditadas: {count}")
        
        # 2. Refrescar vista materializada
        await db.execute(text("REFRESH MATERIALIZED VIEW CONCURRENTLY mv_audit_kpis_daily"))
        await db.commit()
        
        # 3. Consultar KPIs
        res = await db.execute(text("SELECT * FROM mv_audit_kpis_daily LIMIT 1"))
        kpi = res.mappings().first()
        
        if kpi:
            print(f"✅ Auditoría OK: Accuracy={kpi['accuracy_pct']}%, Brier={kpi['avg_brier_score']}")
            return True
        else:
            print("❌ No se generaron KPIs en la vista materializada")
            return False

if __name__ == "__main__":
    asyncio.run(sanity_check_audit())
