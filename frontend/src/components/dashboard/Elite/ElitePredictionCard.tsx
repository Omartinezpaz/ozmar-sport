'use client';

import { useState } from 'react';
import { ArrowUpRight, Trophy, Sparkles, Activity, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Prediction } from '@/types/models';
import { useHydration } from '@/hooks/useHydration';
import { AnalysisModal } from '@/components/predictions/AnalysisModal';
import { cn } from '@/lib/utils';
import { useT, useLocale } from '@/hooks/useTranslations';

interface ElitePredictionCardProps {
  prediction: Prediction;
  index?: number;
}

export function ElitePredictionCard({ prediction, index = 0 }: ElitePredictionCardProps) {
  const t = useT('dashboard');
  const mounted = useHydration();
  const { getLocalizedPath } = useLocale();
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  // Content safe check - using unified types
  const competitionName = prediction.match?.competition?.name || t('prediction_card.elite_series');
  const homeTeamName = prediction.match?.home_team?.name || t('prediction_card.home_team');
  const awayTeamName = prediction.match?.away_team?.name || t('prediction_card.away_team');

  if (!mounted) return <div className="h-[500px] bg-muted/50 animate-pulse rounded-[2.5rem] border border-border" />;

  return (
    <>
      <div 
        className="bg-card flex flex-col justify-between h-full min-h-[520px] overflow-hidden group border border-border rounded-[2.5rem] hover:border-primary/30 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-primary/5 relative"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 -translate-y-1/2 translate-x-1/2 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Header Ficha Técnica (Zen Elite) */}
        <div className="bg-muted/50 px-10 py-8 border-b border-border flex justify-between items-start relative z-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 border border-primary/10 rounded-full">
              <Sparkles size={14} className="text-primary animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{t('prediction_card.neural_engine')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.3em]">
                {t('prediction_card.txid')}{prediction.match_id?.toString().padStart(6, '0')} {"// " + t('prediction_card.pristine_mode')}
              </span>
            </div>
          </div>
          
          <div className="text-right">
             <div className="text-5xl font-display font-black text-foreground leading-none group-hover:text-primary transition-colors duration-500">
                {Math.round(prediction.confidence_score)}%
             </div>
             <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mt-2 block">{t('prediction_card.ai_confidence')}</span>
          </div>
        </div>
        
        {/* Body Content */}
        <div className="relative z-10 px-10 py-12 flex-1 flex flex-col justify-center">
          <div className="flex justify-between items-center mb-10">
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] bg-primary/5 px-4 py-1.5 rounded-lg border border-primary/10">
              {competitionName}
            </p>
            <button 
              onClick={() => setIsAnalysisOpen(true)}
              className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all bg-background px-4 py-2 rounded-xl border border-border shadow-sm hover:shadow-md"
            >
              <Activity size={12} /> {t('prediction_card.analytics')}
            </button>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-1">
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">{t('prediction_card.home_team')}</p>
              <h3 className="text-4xl md:text-5xl font-display font-black uppercase leading-none text-foreground group-hover:translate-x-2 transition-transform duration-500 truncate">
                {homeTeamName}
              </h3>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="h-[1px] flex-1 bg-border" />
              <span className="text-sm font-black text-muted-foreground font-display tracking-[0.3em] italic">{t('prediction_card.vs')}</span>
              <div className="h-[1px] flex-1 bg-border" />
            </div>
            
            <div className="space-y-1 text-right">
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2">{t('prediction_card.away_team')}</p>
              <h3 className="text-4xl md:text-5xl font-display font-black uppercase leading-none text-foreground group-hover:-translate-x-2 transition-transform duration-500 truncate">
                {awayTeamName}
              </h3>
            </div>
          </div>

          {/* Probabilities Ribbon (Zen Style) */}
          <div className="mt-12 flex items-center justify-center gap-3">
             {[
               { l: '1', p: prediction.market_odds_home ? 1/prediction.market_odds_home : 0.45 },
               { l: 'X', p: prediction.market_odds_draw ? 1/prediction.market_odds_draw : 0.25 },
               { l: '2', p: prediction.market_odds_away ? 1/prediction.market_odds_away : 0.30 },
             ].map((m, i) => (
               <div key={i} className="flex-1 bg-muted/50 border border-border px-4 py-3 rounded-2xl flex flex-col items-center group/prob hover:bg-background hover:shadow-lg transition-all">
                 <span className="text-[8px] font-black text-muted-foreground uppercase mb-1">{m.l}</span>
                 <span className={cn(
                   "text-base font-display font-black",
                   m.p > 0.5 ? "text-primary" : "text-foreground"
                 )}>{Math.round(m.p * 100)}%</span>
               </div>
             ))}
          </div>
        </div>
        
        {/* Footer Technical Summary */}
        <div className="relative z-10 bg-muted/30 px-10 py-10 flex justify-between items-end border-t border-border shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">{t('prediction_card.technical_rec')}</p>
               {prediction.is_value_bet && (
                 <div className="flex items-center gap-2 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                    <TrendingUp size={12} className="text-amber-500" />
                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">{t('prediction_card.value_detected')}</span>
                 </div>
               )}
            </div>
            <div className="flex items-center gap-5 bg-foreground/5 px-8 py-5 rounded-[1.25rem] border border-border group-hover:border-primary/30 transition-all duration-500">
               <Trophy size={24} className="text-primary" />
               <p className="text-3xl font-display font-black text-foreground tracking-widest leading-none uppercase">{prediction.pick || t('prediction_card.syncing')}</p>
            </div>
          </div>
          
          <Link 
            href={prediction.match_id ? getLocalizedPath(`/dashboard/matches/${prediction.match_id}`) : "#"} 
            className="w-20 h-20 bg-primary text-primary-foreground flex items-center justify-center rounded-3xl hover:bg-foreground hover:text-background transition-all duration-500 shadow-2xl shadow-primary/20 hover:shadow-foreground/10 group-hover:-translate-y-2 active:scale-95"
          >
            <ArrowUpRight size={40} />
          </Link>
        </div>
      </div>

      <AnalysisModal 
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        predictionId={Number(prediction.match_id)}
        teams={{ home: homeTeamName, away: awayTeamName }}
        isLoading={false}
      />
    </>
  );
}
