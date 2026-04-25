import useSWR from 'swr';
import { apiClient } from '@/lib/api';

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export function useMatchData(matchId: number) {
  // 1. Datos básicos del partido (Incluye eventos y estadísticas)
  const { data: match, error: matchError, isLoading: matchLoading } = useSWR(
    matchId ? `/matches/${matchId}` : null,
    fetcher
  );

  // 2. Predicción Dixon-Coles
  const { data: prediction, error: predError, isLoading: predLoading } = useSWR(
    matchId ? `/predictions/${matchId}?include_narrative=true` : null,
    fetcher
  );

  // 3. Goal Timing (Home)
  const { data: homeTiming, error: timingError, isLoading: timingLoading } = useSWR(
    match?.home_team?.id ? `/analytics/team/${match.home_team.id}/goal-timing` : null,
    fetcher
  );

  // 4. H2H Resumido
  const { data: h2h, error: h2hError, isLoading: h2hLoading } = useSWR(
    match?.home_team?.id && match?.away_team?.id 
      ? `/analytics/h2h?team_a_id=${match.home_team.id}&team_b_id=${match.away_team.id}` 
      : null,
    fetcher
  );

  return {
    match,
    prediction,
    homeTiming,
    h2h,
    isLoading: matchLoading || predLoading || timingLoading || h2hLoading,
    isError: matchError || predError || timingError || h2hError
  };
}
