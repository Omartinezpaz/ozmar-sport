import { useQuery } from '@tanstack/react-query';
import { competitionsApi } from '@/lib/api';

/**
 * Hook para obtener la lista de todas las competiciones disponibles.
 */
export const useCompetitions = () => {
  return useQuery({
    queryKey: ['competitions'],
    queryFn: () => competitionsApi.getAll(),
    staleTime: 24 * 60 * 60 * 1000, // Los metadatos de ligas rara vez cambian (24h)
  });
};

/**
 * Hook para obtener la tabla de posiciones (standings) de una temporada/liga específica.
 */
export const useStandings = (seasonId: number | undefined) => {
  return useQuery({
    queryKey: ['standings', seasonId],
    queryFn: () => seasonId ? competitionsApi.getStandings(seasonId) : [],
    enabled: !!seasonId,
    refetchInterval: 5 * 60 * 1000, // Refrescar cada 5 minutos
  });
};
