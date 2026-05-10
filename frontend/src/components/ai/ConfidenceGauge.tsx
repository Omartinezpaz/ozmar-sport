// frontend/src/components/ai/ConfidenceGauge.tsx
'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

interface ConfidenceGaugeProps {
  confidence: number;
  outcome: string;
}

export const ConfidenceGauge = ({ confidence, outcome }: ConfidenceGaugeProps) => {
  const t = useTranslations('dashboard.ai_modal');
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference * (1 - confidence);
  
  // Mapeo de outcome a texto amigable
  const outcomeKey = {
    'home_win': 'home',
    'draw': 'draw',
    'away_win': 'away'
  }[outcome];

  const outcomeLabel = outcomeKey ? t(`outcomes.${outcomeKey}` as any) : outcome;

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
        {/* Track */}
        <circle 
          cx="50" 
          cy="50" 
          r={radius} 
          fill="none" 
          stroke="rgba(255,255,255,0.05)" 
          strokeWidth="8"
        />
        {/* Progress */}
        <motion.circle 
          cx="50" 
          cy="50" 
          r={radius} 
          fill="none" 
          stroke="url(#emerald-gradient)" 
          strokeWidth="8"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: progress }}
          transition={{ duration: 1.5, ease: "circOut" }}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="emerald-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-3xl font-black text-white"
        >
          {(confidence * 100).toFixed(0)}%
        </motion.span>
        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">
          {outcomeLabel}
        </span>
      </div>

      {/* Glow Effect */}
      <div className="absolute inset-0 rounded-full bg-emerald-500/5 blur-2xl -z-10" />
    </div>
  );
};
