'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Trophy, ChevronRight, Zap } from 'lucide-react';
import { useT, useLocale } from '@/hooks/useTranslations';

interface Quiniela {
  id: string | number;
  name?: string;
  [key: string]: any;
}

interface EliteQuinielaTrackerProps {
  quinielas?: Quiniela[];
}

export function EliteQuinielaTracker({ quinielas }: EliteQuinielaTrackerProps) {
  const t = useT('dashboard');
  const { locale, getLocalizedPath } = useLocale();


  return (
    <div className="bg-card border border-border rounded-[2.5rem] p-10 relative overflow-hidden group shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 -translate-y-1/2 translate-x-1/2 rounded-full blur-[100px] group-hover:bg-primary/10 transition-all duration-1000" />
      
      <div className="relative z-10 space-y-10">
        <div className="flex items-center justify-between border-b border-border pb-8">
          <div className="space-y-2">
            <h3 className="text-4xl font-display font-black text-foreground uppercase tracking-tight">{t('quiniela.title')}</h3>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">{t('quiniela.rank_live')}</p>
          </div>
          <div className="w-14 h-14 bg-muted border border-border rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-500">
            <Trophy className="text-primary" size={28} />
          </div>
        </div>
        
        {quinielas && quinielas.length > 0 ? (
          <div className="space-y-10">
            {quinielas.slice(0, 2).map((q: any) => (
              <div key={q.id || q.quiniela_id} className="space-y-5">
                <div className="flex justify-between items-end">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">{t('quiniela.active_journey')}</p>
                      <h4 className="text-3xl font-display font-black text-foreground leading-none">{q.quiniela_name || t('quiniela.pro_series')}</h4>
                   </div>
                   <div className="text-right">
                      <span className="text-4xl font-display font-black text-primary leading-none">
                        {q.points ?? 0}
                        <span className="text-lg text-muted-foreground ml-2">{t('quiniela.pts')}</span>
                      </span>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-2">
                        {t('quiniela.rank_prefix')}{q.rank || '--'} • {q.total_participants || '--'} {t('quiniela.total')}
                      </p>
                   </div>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden relative border border-border shadow-inner">
                   <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: q.total_participants ? `${Math.min(100, ((q.total_participants - (q.rank || q.total_participants) + 1) / q.total_participants) * 100)}%` : '50%' }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="h-full bg-primary rounded-full" 
                   />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            <p className="text-muted-foreground text-sm font-bold uppercase tracking-[0.2em] leading-relaxed italic text-center">
              {t('quiniela.no_activity')}
            </p>
            <Link href={getLocalizedPath("/dashboard/quinielas")} className="group relative w-full h-16 bg-foreground text-background font-display font-black text-xl flex items-center justify-center gap-4 rounded-2xl overflow-hidden shadow-xl shadow-foreground/10 active:scale-95 transition-all hover:bg-primary hover:text-primary-foreground">
               {t('quiniela.new_quiniela')} <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
