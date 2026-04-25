import { useQuery } from '@tanstack/react-query';
import { predictionsApi } from '@/lib/api';

/**
 * Hook para obtener las predicciones destacadas (featured) generadas por la IA.
 */
export const useFeaturedPredictions = () => {
  return useQuery({
    queryKey: ['predictions', 'featured'],
    queryFn: () => predictionsApi.getFeatured(),
    staleTime: 30 * 60 * 1000, // Las predicciones destacadas duran 30 min antes de ser "viejas"
    refetchInterval: 15 * 60 * 1000, // Re-validar cada 15 min
  });
};

/**
 * Hook para obtener la predicción detallada de un partido específico.
 */
export const useMatchPrediction = (matchId: number | undefined) => {
  return useQuery({
    queryKey: ['predictions', 'match', matchId],
    queryFn: () => matchId ? predictionsApi.getByMatch(matchId) : null,
    enabled: !!matchId,
    // No refrescar automáticamente el detalle si el partido no está en vivo
    // puesto que la predicción previa suele ser estática.
  });
};
