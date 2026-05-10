// frontend/src/components/ai/FeatureInsights.tsx
'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { PredictionExplainability } from '@/types/predictions';

interface FeatureInsightsProps {
  explainability: PredictionExplainability;
}

export const FeatureInsights = ({ explainability }: FeatureInsightsProps) => {
  const t = useTranslations('dashboard.ai_modal');
  const { top_features, poisson_weight, xgboost_weight } = explainability;

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">
          {t('factors_title')} (SHAP)
        </h4>
        <div className="space-y-3">
          {top_features.map((feature, index) => (
            <div key={feature} className="space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-300 font-medium">
                  {t(`feature_labels.${feature}` as any)}
                </span>
                <span className="text-emerald-400 font-mono">
                  {t('high_impact')}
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
          {t('ensemble_distribution')}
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
          {t('xgboost_desc')}
        </p>
      </div>
    </div>
  );
};
