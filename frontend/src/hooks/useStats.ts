import useSWR from 'swr';
import { fetcher, endpoints } from '@/lib/api';

export function useStats() {
  const { data, error, isLoading } = useSWR(endpoints.stats.public, fetcher, {
    revalidateOnFocus: false,
    refreshInterval: 300000, // 5 minutes
  });

  return {
    trackRecord: data,
    isLoading,
    isError: error,
  };
}
