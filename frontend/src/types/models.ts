/**
 * Definiciones de tipos estándar para el dominio de Ozmar Sport.
 * Se utilizan en toda la aplicación para garantizar consistencia y seguridad.
 */

export interface Team {
  id: string | number;
  name: string;
  logo_url?: string;
  flag_url?: string; // Para equipos nacionales (Mundial)
}

export interface Competition {
  id: string | number;
  name: string;
  country?: string | { name: string; flag_url?: string };
}

export interface Match {
  id: string | number;
  home_team: Team;
  away_team: Team;
  competition: Competition;
  scheduled_at: string;
  start_time?: string;
  status: string;
  home_score?: number;
  away_score?: number;
  prediction?: Prediction;
}

export interface Prediction {
  id: string | number;
  match_id: string | number;
  match?: Match;
  pick: string;
  confidence_score: number;
  explanation?: string;
  home_win_prob?: number;
  draw_prob?: number;
  away_win_prob?: number;
  prob_home?: number; // UI Alias
  prob_draw?: number; // UI Alias
  prob_away?: number; // UI Alias
  over_25_prob?: number;
  btts_prob?: number;
  predicted_score_home?: number;
  predicted_score_away?: number;
  
  // ✅ Campos de Valor (Elite)
  market_odds_home?: number;
  market_odds_draw?: number;
  market_odds_away?: number;
  is_value_bet: boolean;
  ev_value: number;

  ai_narrative?: {
    headline: string;
    summary: string;
    key_factors: string[];
  };
}

export interface UserStats {
  roi: number;
  win_rate: number;
  total_predictions: number;
  current_streak: number;
}
