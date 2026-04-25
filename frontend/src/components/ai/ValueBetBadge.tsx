// frontend/src/components/ai/ValueBetBadge.tsx
'use client';

import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

export const ValueBetBadge = ({ evPlus }: { evPlus: number }) => (
  <motion.div 
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full"
  >
    <div className="relative">
      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute inset-0 bg-emerald-400 rounded-full blur-sm"
      />
    </div>
    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-tight">
      EV+ {evPlus}%
    </span>
  </motion.div>
);
