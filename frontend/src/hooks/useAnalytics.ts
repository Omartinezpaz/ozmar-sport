import useSWR from 'swr';
import { fetcher, endpoints } from '@/lib/api';
import { TrackRecordDetailedResponse } from '@/lib/types';

export function useAnalytics(days: number = 30) {
  const { data, error, isLoading } = useSWR<TrackRecordDetailedResponse>(
    endpoints.stats.detailed(days), 
    fetcher,
    {
      revalidateOnFocus: false,
      refreshInterval: 600000, // 10 minutes
    }
  );

  return {
    performance: data,
    isLoading,
    isError: error,
  };
}
