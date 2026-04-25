'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Zap, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useRevealAnimation } from '@/components/ui/PageTransition';

interface Prediction {
  id: string | number;
  match_id: string | number;
  match?: {
    home_team: { name: string; logo_url?: string };
    away_team: { name: string; logo_url?: string };
    competition: { name: string };
  };
  pick?: string;
  confidence_score: number;
}

interface ElitePredictionCardProps {
  prediction: Prediction;
  index?: number;
}

export function ElitePredictionCard({ prediction, index = 0 }: ElitePredictionCardProps) {
  const reveal = useRevealAnimation(index * 0.1 + 0.3);

  return (
    <motion.div 
      {...reveal}
      className="elite-card-brutalist group flex flex-col justify-between h-full min-h-[420px] !p-0 bg-white dark:bg-slate-950/60"
    >
      <div className="absolute top-0 left-0 w-full h-2 bg-primary opacity-50 group-hover:opacity-100 transition-opacity z-20" />
      <div className="elite-scanline opacity-10 group-hover:opacity-20 pointer-events-none" />
      
      {/* Header Ficha Técnica */}
      <div className="bg-slate-950 dark:bg-slate-900 px-8 py-6 border-b-[6px] border-slate-950 flex justify-between items-start relative z-10">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-primary/20 text-primary border-4 border-primary/30 shadow-[4px_4px_0px_0px_rgba(29,158,117,0.2)]">
            <Zap size={14} className="fill-primary" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Engine v4.2</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[11px] font-mono text-white/50 uppercase tracking-[0.4em]">
              FICHA_TECNICA // OP_{prediction.match_id?.toString().padStart(4, '0')}
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex flex-col items-end">
            <div className="relative group/score">
              <span className="text-6xl elite-heading text-primary leading-none group-hover/score:scale-110 inline-block transition-transform duration-300">
                {Math.round(prediction.confidence_score)}%
              </span>
              <div className="absolute -top-1 -right-4 w-2 h-2 bg-primary animate-ping" />
            </div>
            <span className="text-[9px] font-mono text-white/40 uppercase tracking-[0.3em] mt-1">CONF_RATING</span>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 px-8 py-10 flex-1 flex flex-col justify-center border-b-[6px] border-slate-950/5 dark:border-white/5 bg-slate-50 dark:bg-transparent">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] mb-6">
          {prediction.match?.competition?.name || 'Elite Series'} // COMBATANTS
        </p>
        <div className="space-y-2">
          <h3 className="text-5xl md:text-6xl elite-heading leading-none group-hover:text-primary group-hover:translate-x-2 transition-all duration-300 truncate">
            {prediction.match?.home_team?.name || 'LOCAL_UNIT'}
          </h3>
          <div className="flex items-center gap-4 py-4">
            <div className="h-[4px] flex-1 bg-slate-950/10 dark:bg-white/10" />
            <span className="text-2xl font-black text-muted-foreground/30 italic font-barlow tracking-widest uppercase">VS</span>
            <div className="h-[4px] flex-1 bg-slate-950/10 dark:bg-white/10" />
          </div>
          <h3 className="text-5xl md:text-6xl elite-heading leading-none group-hover:text-primary group-hover:translate-x-2 transition-all duration-300 delay-75 truncate text-right">
            {prediction.match?.away_team?.name || 'VISITOR_UNIT'}
          </h3>
        </div>
      </div>
      
      {/* Footer / Action */}
      <div className="relative z-10 bg-white dark:bg-slate-950 px-8 py-8 flex justify-between items-end">
        <div className="space-y-3">
          <p className="text-[10px] font-mono font-black text-muted-foreground opacity-60 uppercase tracking-[0.4em]">ALGORITMO_RECOMIENDA</p>
          <div className="flex items-center gap-4 bg-slate-950 text-white px-6 py-4 border-[4px] border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75]">
             <Trophy size={20} className="text-primary fill-primary/20" />
             <p className="text-3xl elite-heading leading-none tracking-widest">{prediction.pick || 'WAITING...'}</p>
          </div>
        </div>
        
        <Link 
          href={`/dashboard/matches/${prediction.match_id}`} 
          className="w-16 h-16 bg-white border-[4px] border-slate-950 text-slate-950 flex items-center justify-center hover:bg-primary hover:border-primary hover:text-slate-950 transition-all duration-300 shadow-[6px_6px_0px_0px_#1D9E75] hover:shadow-none hover:translate-x-1.5 hover:translate-y-1.5"
        >
          <ArrowUpRight size={32} className="stroke-[3]" />
        </Link>
      </div>
    </motion.div>
  );
}
