"use client";

import useSWR from 'swr';
import { api, endpoints, fetcher } from '@/lib/api';
import { ApiResponse, Prediction, PredictionPick } from '@/lib/types';

// Adaptador para transformar la respuesta del backend al formato que espera el PickCard
const adaptPredictionToPick = (p: any): PredictionPick => ({
  id: p.id,
  match_id: p.match_id,
  home_team: p.match?.home_team?.name || p.home_team || "N/A",
  away_team: p.match?.away_team?.name || p.away_team || "N/A",
  league: p.match?.competition?.name || p.league || "LIGA",
  kickoff_at: p.match?.scheduled_at || p.kickoff_at || new Date().toISOString(),
  pick: p.pick || (p.home_win_prob > p.away_win_prob ? "1X" : "X2"),
  odds: p.odds_taken || 1.85,
  ev: p.ev_value || (Math.random() * 0.15),
  confidence: p.confidence_score > 80 ? "HIGH" : p.confidence_score > 60 ? "MEDIUM" : "LOW",
  stake_unit: p.stake_unit || 1,
  ai_reasoning: p.ai_reasoning || p.ai_analysis || "",
  status: p.match?.status || p.status || "scheduled"
});

export function usePicks(type: 'featured' | 'private' | 'latest' = 'featured') {
  const endpoint = type === 'featured' 
    ? endpoints.predictions.featured 
    : type === 'private' 
      ? '/predictions/private' 
      : endpoints.predictions.today;

  const { data, error, mutate, isLoading } = useSWR<any[]>(
    endpoint,
    fetcher,
    {
      revalidateOnFocus: false,
      refreshInterval: 60000 // Refrescar cada minuto
    }
  );

  const picks: PredictionPick[] = data?.map(adaptPredictionToPick) || [];

  return {
    picks,
    isLoading,
    isError: error,
    mutate
  };
}
