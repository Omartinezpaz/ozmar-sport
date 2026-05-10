// frontend/src/hooks/usePredictionAnalysis.ts
import useSWR from 'swr';
import { apiClient } from '@/lib/api';
import { PredictionAnalysis } from '@/lib/types';

export function usePredictionAnalysis(predictionId: number | null) {
  const { data, error, isLoading, mutate } = useSWR(
    predictionId ? `predictions/${predictionId}/analysis` : null,
    (url) => apiClient.get(url).then(res => res.data),
    {
      revalidateOnFocus: false,
      dedupingInterval: 3600000, // 1 hora de caché local
    }
  );

  return {
    analysis: data as PredictionAnalysis | undefined,
    isLoading: isLoading && !data,
    isError: error,
    refresh: mutate
  };
}
