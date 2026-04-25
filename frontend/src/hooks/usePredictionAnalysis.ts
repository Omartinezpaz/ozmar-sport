import useSWR from 'swr';
import { PredictionAnalysis } from '@/types/prediction-analysis';
import { fetcher } from '@/lib/api';

export const usePredictionAnalysis = (predictionId: number | null) => {
  return useSWR<PredictionAnalysis>(
    predictionId ? `/predictions/${predictionId}/analysis` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 5 * 60 * 1000,
      errorRetryCount: 3
    }
  );
};
