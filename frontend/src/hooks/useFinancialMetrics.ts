// frontend/src/hooks/useFinancialMetrics.ts
import useSWR from 'swr';
import { apiClient } from '@/lib/api';

export interface FinancialKPIs {
  mrr: number;
  mrr_growth_pct: number | null;
  paid_users: number;
  total_users: number;
  conversion_rate: number;
}

export interface FinancialSeries {
  period: string;
  new_users: number;
  new_paid: number;
  conversion_rate: number;
}

export interface FinancialSummary {
  kpis: FinancialKPIs;
  series: FinancialSeries[];
  generated_at: string;
}

export function useFinancialMetrics(days: number = 30, groupBy: 'day' | 'week' | 'month' = 'day') {
  const { data, error, isLoading, mutate } = useSWR(
    `admin/financial/summary?days=${days}&group_by=${groupBy}`,
    (url: string) => apiClient.get(url).then(res => res.data),
    {
      refreshInterval: 300000, // 5 min
      revalidateOnFocus: false,
      dedupingInterval: 60000
    }
  );

  return {
    metrics: data as FinancialSummary | undefined,
    isLoading,
    isError: error,
    refresh: mutate
  };
}
