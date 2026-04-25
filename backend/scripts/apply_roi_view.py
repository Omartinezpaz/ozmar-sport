
import asyncio
from app.database import async_session_maker
from sqlalchemy import text

async def create_view():
    sql = """
    CREATE MATERIALIZED VIEW IF NOT EXISTS mv_user_roi_daily AS
    SELECT 
      bs.user_id,
      DATE(bp.created_at) as date,
      COUNT(*) as total_picks,
      COUNT(*) FILTER (WHERE bp.status = 'won') as won,
      ROUND(COUNT(*) FILTER (WHERE bp.status = 'won') * 100.0 / NULLIF(COUNT(*), 0), 1) as accuracy,
      SUM(CASE WHEN bp.status = 'won' THEN (CAST(bp.actual_odds AS FLOAT) - 1) * CAST(bp.suggested_stake AS FLOAT) 
               WHEN bp.status = 'lost' THEN -CAST(bp.suggested_stake AS FLOAT) ELSE 0 END) as daily_pnl,
      SUM(SUM(CASE WHEN bp.status = 'won' THEN (CAST(bp.actual_odds AS FLOAT) - 1) * CAST(bp.suggested_stake AS FLOAT) 
                   WHEN bp.status = 'lost' THEN -CAST(bp.suggested_stake AS FLOAT) ELSE 0 END)) OVER (PARTITION BY bs.user_id ORDER BY DATE(bp.created_at)) as cumulative_pnl
    FROM betting_picks bp
    JOIN betting_slips bs ON bp.slip_id = bs.id
    WHERE bp.status IN ('won', 'lost', 'void')
    GROUP BY bs.user_id, DATE(bp.created_at)
    ORDER BY bs.user_id, date;

    CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_user_roi_user_date ON mv_user_roi_daily (user_id, date);
    """
    async with async_session_maker() as session:
        try:
            # We need to run these separately because of potential semicolon issues in some drivers
            statements = sql.split(";")
            for stmt in statements:
                if stmt.strip():
                    await session.execute(text(stmt))
            await session.commit()
            print("Materialized view created successfully.")
        except Exception as e:
            print(f"Error creating view: {e}")
            await session.rollback()

if __name__ == "__main__":
    asyncio.run(create_view())
