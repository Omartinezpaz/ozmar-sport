// frontend/src/components/ai/FeatureInsights.tsx
'use client';

import { motion } from 'framer-motion';
import { PredictionExplainability } from '@/types/predictions';

interface FeatureInsightsProps {
  explainability: PredictionExplainability;
}

export const FeatureInsights = ({ explainability }: FeatureInsightsProps) => {
  const { top_features, poisson_weight, xgboost_weight } = explainability;

  // Mock de labels legibles para las features
  const featureLabels: Record<string, string> = {
    'momentum_home': 'Impulso Local',
    'momentum_away': 'Impulso Visitante',
    'h2h_advantage': 'Ventaja Histórica',
    'injury_impact_home': 'Impacto de Bajas (L)',
    'injury_impact_away': 'Impacto de Bajas (V)',
    'weather_rain_factor': 'Factor Climático',
    'is_derby': 'Intensidad Derby',
    'poisson_home_win': 'Base Estadística (L)',
    'poisson_away_win': 'Base Estadística (V)',
    'poisson_draw': 'Base Estadística (X)'
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">
          Factores Determinantes (SHAP)
        </h4>
        <div className="space-y-3">
          {top_features.map((feature, index) => (
            <div key={feature} className="space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-300 font-medium">
                  {featureLabels[feature] || feature}
                </span>
                <span className="text-emerald-400 font-mono">
                  High Impact
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - (index * 15)}%` }}
                  transition={{ delay: 0.2 + (index * 0.1), duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-white/5">
        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">
          Distribución del Ensemble
        </h4>
        <div className="flex gap-3">
          <div className="flex-1 p-3 bg-white/5 border border-white/10 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-400 mb-1">Dixon-Coles</p>
            <p className="text-xl font-black text-white">{(poisson_weight * 100).toFixed(0)}%</p>
            <div className="mt-2 h-1 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-slate-400" style={{ width: `${poisson_weight * 100}%` }} />
            </div>
          </div>
          <div className="flex-1 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
            <p className="text-[10px] font-bold text-emerald-400 mb-1">XGBoost ML</p>
            <p className="text-xl font-black text-white">{(xgboost_weight * 100).toFixed(0)}%</p>
            <div className="mt-2 h-1 bg-emerald-900 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${xgboost_weight * 100}%` }} />
            </div>
          </div>
        </div>
        <p className="text-[9px] text-slate-500 mt-3 text-center italic">
          El modelo XGBoost ajusta la base estadística según el contexto actual del partido.
        </p>
      </div>
    </div>
  );
};
