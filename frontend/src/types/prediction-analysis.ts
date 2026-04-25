// frontend/src/types/prediction-analysis.ts

export interface XGPoint {
  minute: number;
  home_xg: number;
  away_xg: number;
  event?: string | null;
}

export interface ConfidenceFactor {
  label: string;
  impact: number; // -1.0 to 1.0
  description: string;
}

export interface DixonColesAnalysis {
  lambda_home: number;
  lambda_away: number;
  rho_correction: number;
  probability_matrix: number[][];
}

export interface PredictionAnalysis {
  id: number;
  confidence_score: number;
  ev_total: number;
  dixon_coles: DixonColesAnalysis;
  xg_timeline: XGPoint[];
  confidence_factors: ConfidenceFactor[];
  ai_reasoning: string;
  narrative?: {
    headline: string;
    summary: string;
    key_factors: string[];
    risk_warning: string;
    confidence_verbal: 'alta' | 'media' | 'baja';
  };
  updated_at: string;
}
