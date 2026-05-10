// frontend/src/components/ai/ProbabilityMatrix.tsx
'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

interface ProbabilityMatrixProps {
  probabilities: Record<string, number>;
  poissonMatrix?: number[][];
}

export const ProbabilityMatrix = ({ probabilities, poissonMatrix }: ProbabilityMatrixProps) => {
  const t = useTranslations('dashboard.ai_modal');

  // Si no hay matriz, mostramos un desglose de las probabilidades principales
  const mainProbs = [
    { label: `${t('outcomes.home')} (1)`, value: probabilities.home_win, color: 'bg-emerald-500' },
    { label: `${t('outcomes.draw')} (X)`, value: probabilities.draw, color: 'bg-slate-500' },
    { label: `${t('outcomes.away')} (2)`, value: probabilities.away_win, color: 'bg-blue-500' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {mainProbs.map((prob) => (
          <div key={prob.label} className="p-3 bg-white/5 border border-white/10 rounded-2xl text-center">
            <p className="text-[10px] font-bold text-slate-500 mb-1">{prob.label}</p>
            <p className="text-xl font-black text-white">{(prob.value * 100).toFixed(1)}%</p>
            <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${prob.value * 100}%` }}
                className={`h-full ${prob.color}`}
              />
            </div>
          </div>
        ))}
      </div>

      {poissonMatrix ? (
        <div className="pt-4">
          <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">
            {t('poisson_title')}
          </h4>
          <div className="relative overflow-hidden rounded-xl border border-white/5 bg-black/20 p-2">
            <div className="grid grid-cols-7 gap-1">
              <div className="aspect-square flex items-center justify-center text-[10px] font-bold text-slate-600">L \ V</div>
              {[0, 1, 2, 3, 4, 5].map(v => (
                <div key={v} className="aspect-square flex items-center justify-center text-[10px] font-bold text-slate-400">{v}</div>
              ))}
              
              {[0, 1, 2, 3, 4, 5].map(h => (
                <>
                  <div key={`h-${h}`} className="aspect-square flex items-center justify-center text-[10px] font-bold text-slate-400">{h}</div>
                  {[0, 1, 2, 3, 4, 5].map(v => {
                    const val = poissonMatrix[h][v];
                    const opacity = Math.min(val * 5, 100);
                    return (
                      <div 
                        key={`${h}-${v}`} 
                        className="aspect-square rounded-sm flex items-center justify-center text-[8px] font-mono transition-colors hover:bg-white/10"
                        style={{ backgroundColor: `rgba(16, 185, 129, ${opacity / 100})` }}
                        title={`${h}-${v}: ${val}%`}
                      >
                        {val > 2 ? `${val}%` : ''}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
          <p className="text-[9px] text-slate-600 mt-3 text-right">
            {t('poisson_note')}
          </p>
        </div>
      ) : (
        <div className="py-12 border border-dashed border-white/10 rounded-2xl text-center">
          <p className="text-sm text-slate-500">{t('poisson_matrix_restricted')}</p>
        </div>
      )}
    </div>
  );
};
