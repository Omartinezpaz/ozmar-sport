import { useQuery } from '@tanstack/react-query';
import { matchesApi } from '@/lib/api';

/**
 * Hook para obtener los partidos programados para hoy.
 */
export const useTodayMatches = () => {
  return useQuery({
    queryKey: ['matches', 'today'],
    queryFn: () => matchesApi.getToday(),
    refetchInterval: 60 * 1000, // Refrescar cada minuto
  });
};

/**
 * Hook para obtener los partidos que están en vivo actualmente.
 */
export const useLiveMatches = () => {
  return useQuery({
    queryKey: ['matches', 'live'],
    queryFn: () => matchesApi.getLive(),
    refetchInterval: 30 * 1000, // Refrescar cada 30 segundos (vital para live)
  });
};

/**
 * Hook para obtener un partido específico por su ID.
 */
export const useMatchDetail = (matchId: number | undefined) => {
  return useQuery({
    queryKey: ['matches', matchId],
    queryFn: () => matchId ? matchesApi.getById(matchId) : null,
    enabled: !!matchId,
  });
};

/**
 * Hook para obtener los partidos de una competición específica.
 */
export const useCompetitionMatches = (compId: number | undefined) => {
  return useQuery({
    queryKey: ['matches', 'competition', compId],
    queryFn: () => compId ? matchesApi.getByCompetition(compId) : [],
    enabled: !!compId,
  });
};
export const useMatches = (type: 'today' | 'live' = 'today') => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['matches', type],
    queryFn: () => type === 'today' ? matchesApi.getToday() : matchesApi.getLive(),
    refetchInterval: type === 'today' ? 60 * 1000 : 30 * 1000,
  });

  return {
    matches: data,
    isLoading,
    error
  };
};
