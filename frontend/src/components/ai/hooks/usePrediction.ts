// frontend/src/components/ai/hooks/usePrediction.ts
'use client';

import { useQuery } from '@tanstack/react-query';
import { PredictionResponse } from '@/types/predictions';

export const usePrediction = (matchId: string, userTier: string) => {
  return useQuery<PredictionResponse, Error>({
    queryKey: ['prediction', matchId, userTier],
    queryFn: async () => {
      // Nota: El backend espera match_id como integer, pero el hook recibe string del modal
      const response = await fetch(`/api/v1/predictions/${matchId}?include_narrative=true`, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.detail || 'Error fetching prediction');
      }
      
      // La respuesta viene envuelta en ApiResponse { data: ... }
      return result.data;
    },
    enabled: !!matchId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};
