
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_user_roi_daily AS
SELECT 
  bs.user_id,
  DATE(bp.created_at) as date,
  COUNT(*) as total_picks,
  COUNT(*) FILTER (WHERE bp.status = 'won') as won,
  ROUND(COUNT(*) FILTER (WHERE bp.status = 'won') * 100.0 / NULLIF(COUNT(*), 0), 1) as accuracy,
  SUM(CASE WHEN bp.status = 'won' THEN (bp.actual_odds - 1) * bp.suggested_stake 
           WHEN bp.status = 'lost' THEN -bp.suggested_stake ELSE 0 END) as daily_pnl,
  SUM(SUM(CASE WHEN bp.status = 'won' THEN (bp.actual_odds - 1) * bp.suggested_stake 
               WHEN bp.status = 'lost' THEN -bp.suggested_stake ELSE 0 END)) OVER (PARTITION BY bs.user_id ORDER BY DATE(bp.created_at)) as cumulative_pnl
FROM betting_picks bp
JOIN betting_slips bs ON bp.slip_id = bs.id
WHERE bp.status IN ('won', 'lost', 'void')
GROUP BY bs.user_id, DATE(bp.created_at)
ORDER BY bs.user_id, date;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_user_roi_user_date ON mv_user_roi_daily (user_id, date);
