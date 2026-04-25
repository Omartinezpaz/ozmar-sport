import useSWR from 'swr'
import { apiClient } from '@/lib/api'

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export interface PerformanceMetrics {
  total_picks: number
  won_picks: number
  accuracy_rate: number
  total_pnl: number
  roi_percentage: number
  avg_odds: number
  current_tier: string
}

export function useProfileData() {
  const { data: profile, error: err1, isLoading: load1 } = useSWR('/users/me/profile', fetcher)
  const { data: history, error: err2, isLoading: load2 } = useSWR('/users/me/roi-history?period=30d', fetcher)

  return {
    profile,
    history: history || [],
    isLoading: load1 || load2,
    isError: err1 || err2
  }
}
