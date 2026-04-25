import useSWR from 'swr'
import { apiClient } from '@/lib/api'

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export interface AuditKPI {
  audit_date: string
  total_audited: number
  accuracy_pct: number
  avg_brier_score: number
  avg_calibration_error: number
  avg_pnl_unit: number
}

export function useAdminAudit(params: { date_from?: string; date_to?: string; force_refresh?: boolean } = {}) {
  const query = new URLSearchParams();
  if (params.date_from) query.set('date_from', params.date_from);
  if (params.date_to) query.set('date_to', params.date_to);
  if (params.force_refresh) query.set('force_refresh', 'true');

  const { data: kpis, error: err1, isLoading: load1, mutate: refreshKpis } = useSWR(`/admin/audit/kpis?${query.toString()}`, fetcher)
  const { data: outliers, error: err2, isLoading: load2, mutate: refreshOutliers } = useSWR(`/admin/audit/outliers`, fetcher)

  return {
    kpis: kpis || [],
    outliers: outliers || [],
    isLoading: load1 || load2,
    isError: err1 || err2,
    refresh: () => { refreshKpis(); refreshOutliers(); }
  }
}
