// frontend/src/components/ai/AINarrative.tsx
'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Sparkles, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { PredictionNarrative } from '@/types/predictions';

interface AINarrativeProps {
  narrative?: PredictionNarrative;
  isLoading?: boolean;
}

export const AINarrative = ({ narrative, isLoading }: AINarrativeProps) => {
  const t = useTranslations('dashboard.ai_modal');

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-white/5 rounded-xl w-3/4" />
        <div className="h-20 bg-white/5 rounded-2xl w-full" />
      </div>
    );
  }

  if (!narrative) return null;

  // Si el usuario necesita upgrade, el backend lo indica aquí
  if (narrative.upgrade_required) return null; // El modal principal maneja el prompt de upgrade en el tab de insights

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Headline */}
      <div className="relative">
        <div className="absolute -left-4 top-0 bottom-0 w-1 bg-emerald-500 rounded-full" />
        <h4 className="text-xl font-black text-white leading-tight">
          {narrative.headline}
        </h4>
      </div>

      {/* Summary */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-slate-300 text-sm leading-relaxed">
        {narrative.summary}
      </div>

      {/* Key Factors */}
      <div className="grid grid-cols-1 gap-3">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          {t('factors_title')}
        </p>
        <div className="flex flex-wrap gap-2">
          {narrative.key_factors.map((factor, i) => (
            <div 
              key={i}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 
                         text-emerald-400 text-xs font-medium flex items-center gap-2"
            >
              <ChevronRight className="w-3 h-3" />
              {factor}
            </div>
          ))}
        </div>
      </div>

      {/* Risk Warning */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-1">{t('risk_note_title')}</p>
          <p className="text-xs text-amber-500/70">{narrative.risk_warning}</p>
        </div>
      </div>
    </motion.div>
  );
};
