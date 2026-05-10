# backend/app/services/financial_metrics.py
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta

async def get_financial_summary(db: AsyncSession, days: int = 30, group_by: str = "day") -> dict:
    """
    Calcula KPIs financieros agregados con series temporales.
    Optimizado para el Dashboard Admin 'Zen Elite'.
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # 1. KPIs principales (consulta optimizada)
    kpi_query = text("""
        SELECT 
            SUM(CASE WHEN role = 'pro' THEN 9.99 
                     WHEN role = 'elite' THEN 29.99 
                     ELSE 0 END) as estimated_mrr,
            COUNT(*) FILTER (WHERE role != 'free' AND is_active = true) as paid_users,
            COUNT(*) FILTER (WHERE is_active = true) as total_users
        FROM users
    """)
    kpi_result = await db.execute(kpi_query)
    kpi_row = kpi_result.fetchone()
    
    # 2. Serie temporal de nuevos usuarios por período
    # Nota: Usamos DATE_TRUNC de PostgreSQL para agrupar
    interval = "day" if group_by == "day" else "week" if group_by == "week" else "month"
    
    series_query = text(f"""
        SELECT 
            DATE_TRUNC('{interval}', created_at) as period,
            COUNT(*) as new_users,
            COUNT(*) FILTER (WHERE role != 'free') as new_paid
        FROM users
        WHERE created_at >= :start_date
        GROUP BY 1
        ORDER BY 1 ASC
    """)
    
    series_result = await db.execute(series_query, {
        "start_date": start_date
    })
    
    series_data = []
    for row in series_result.fetchall():
        series_data.append({
            "period": row.period.isoformat(),
            "new_users": row.new_users,
            "new_paid": row.new_paid,
            "conversion_rate": round((row.new_paid / max(row.new_users, 1)) * 100, 2)
        })
    
    # 3. Cálculo de crecimiento MRR (comparativa vs período anterior)
    prev_start = start_date - timedelta(days=days)
    growth_query = text("""
        SELECT 
            SUM(CASE WHEN role = 'pro' THEN 9.99 
                     WHEN role = 'elite' THEN 29.99 
                     ELSE 0 END) as prev_mrr
        FROM users
        WHERE created_at BETWEEN :prev_start AND :start_date
          AND is_active = true
    """)
    growth_result = await db.execute(growth_query, {
        "prev_start": prev_start,
        "start_date": start_date
    })
    
    prev_mrr = growth_result.scalar() or 0
    current_mrr = kpi_row.estimated_mrr or 0
    mrr_growth = round(((current_mrr - prev_mrr) / max(prev_mrr, 1)) * 100, 2) if prev_mrr > 0 else 0
    
    return {
        "kpis": {
            "mrr": round(float(current_mrr), 2),
            "mrr_growth_pct": mrr_growth,
            "paid_users": kpi_row.paid_users or 0,
            "total_users": kpi_row.total_users or 0,
            "conversion_rate": round((kpi_row.paid_users / max(kpi_row.total_users, 1)) * 100, 2)
        },
        "series": series_data,
        "generated_at": datetime.utcnow().isoformat()
    }
