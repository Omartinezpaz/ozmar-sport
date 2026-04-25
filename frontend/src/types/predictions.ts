// frontend/src/types/predictions.ts

export interface PredictionExplainability {
  poisson_weight: number;
  xgboost_weight: number;
  top_features: string[];
  model_weights?: {
    poisson: number;
    xgboost: number;
  };
}

export interface PredictionNarrative {
  headline: string;
  summary: string;
  key_factors: string[];
  risk_warning: string;
  confidence_verbal: string;
  upgrade_required?: boolean;
}

export interface PredictionResponse {
  match_id: number;
  match_name: string;
  outcome: 'home_win' | 'draw' | 'away_win';
  confidence: number;
  probs: {
    home_win: number;
    draw: number;
    away_win: number;
  };
  value_bet: boolean;
  ev_plus: number;
  model_version: string;
  last_updated: string;
  explainability?: PredictionExplainability;
  poisson_score_matrix?: number[][]; 
  narrative?: PredictionNarrative;
}

export interface Pick {
  id: number;
  match_id: number;
  home_team: string;
  away_team: string;
  competition: string;
  match_date: string;
  pick: string;
  confidence: number;
  probs: Record<string, number>;
  is_premium: boolean;
  ev_plus?: number;
  explainability?: any;
}

export interface Match {
  id: number;
  home_team: { name: string, elo_rating: number };
  away_team: { name: string, elo_rating: number };
}

export interface Prediction {
  id: number;
  match?: Match;
  home_win_prob: number;
  draw_prob: number;
  away_win_prob: number;
  confidence_score: number;
  ai_reasoning?: string;
  predicted_score_home: number;
  predicted_score_away: number;
}
