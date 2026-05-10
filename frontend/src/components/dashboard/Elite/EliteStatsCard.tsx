'use client';

import { motion } from 'framer-motion';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRevealAnimation } from '@/components/ui/PageTransition';
import { useHydration } from '@/hooks/useHydration';
import { useT } from '@/hooks/useTranslations';

interface EliteStatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  index?: number;
}

export function EliteStatsCard({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  index = 0
}: EliteStatsCardProps) {
  const t = useT('dashboard');
  const reveal = useRevealAnimation(index * 0.1);
  const mounted = useHydration();

  return (
    <motion.div 
      {...reveal}
      whileHover={{ y: -4 }}
      className="flex flex-col justify-between min-h-[200px] bg-card p-8 border border-border shadow-sm rounded-2xl hover:shadow-xl transition-all duration-300 group relative overflow-hidden"
    >
      {/* Background Decorative Element */}
      <div className="absolute -top-12 -right-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity group-hover:rotate-12 duration-700 pointer-events-none text-primary">
        <Icon size={180} />
      </div>
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-muted border border-border group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-500">
          <Icon className="text-muted-foreground group-hover:text-primary group-hover:scale-110 transition-all duration-500" size={28} />
        </div>
        
        {trend && (
          <div className="flex flex-col items-end gap-2">
            <div className={cn(
              "px-3 py-1.5 rounded-lg border font-black font-bebas text-xs flex items-center gap-2",
              trend === 'up' ? "bg-primary/10 text-primary border-primary/20" : "bg-red-50 text-red-600 border-red-100"
            )}>
              {trend === 'up' ? '+' : '-'}{Math.abs(12.4).toFixed(1)}% {trend === 'up' ? <ArrowUpRight size={14} /> : null}
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 mt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 text-muted-foreground">{title}</p>
        <div className="flex items-end justify-between gap-4">
           <h3 className="text-5xl font-black font-bebas leading-none tracking-tight text-foreground group-hover:text-primary transition-colors duration-500">{value}</h3>
            <div className="flex items-center gap-2 px-3 py-1.5 border border-border bg-muted rounded-full">
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(29,158,117,0.5)]" />
              <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">{t('stats_card.live_data')}</span>
           </div>
        </div>
      </div>
      
      {/* Tactical Corner Accent */}
      <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-br from-transparent to-primary/[0.03] pointer-events-none" />
    </motion.div>
  );
}
