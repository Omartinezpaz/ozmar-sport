'use client';

import { motion, Variants } from 'framer-motion';
import { BarChart3, Sparkles, Activity, TrendingUp } from 'lucide-react';
import { useRevealAnimation } from '@/components/ui/PageTransition';
import { useHydration } from '@/hooks/useHydration';
import Mounted from '@/components/Mounted';

import { useAnalytics } from '@/hooks/useAnalytics';
import { cn } from '@/lib/utils';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const barVariants: Variants = {
  hidden: { height: 0, opacity: 0 },
  visible: (height: number) => ({
    height: `${height}%`,
    opacity: 1,
    transition: {
      duration: 1,
      ease: "easeOut" as const
    }
  })
};



import { useT, useLocale } from '@/hooks/useTranslations';

export function EliteMonthlyPerformanceChart() {
  const t = useT('dashboard');
  const { locale } = useLocale();
  const reveal = useRevealAnimation(0.2);
  const mounted = useHydration();
  const { performance, isLoading } = useAnalytics(30);
  
  // Procesar datos para el gráfico
  const chartData = performance?.chart_data || [];
  
  // Si no hay datos, mostrar placeholders o mensaje
  const hasData = chartData.length > 0;
  
  // Si tenemos pocos datos (ej: menos de 7 días), rellenamos con ceros o mostramos los disponibles
  // Para el gráfico mensual, intentamos mostrar los últimos puntos
  const displayData = hasData ? chartData.map(p => p.cumulative_roi) : [0, 0, 0, 0, 0, 0, 0];
  const displayLabels = hasData 
    ? chartData.map(p => {
        const d = new Date(p.date);
        return d.toLocaleDateString(locale, { day: '2-digit', month: 'short' }).toUpperCase();
      })
    : ['--', '--', '--', '--', '--', '--', '--'];

  return (
    <Mounted>
      <motion.div 
        {...reveal} 
        className="w-full h-full bg-card relative overflow-hidden group"
      >
        {/* Tactical Background Accents (Zen Elite) */}
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
           <Activity size={200} className="text-primary" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mb-20">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-foreground text-background flex items-center justify-center rounded-2xl shadow-xl">
                  <BarChart3 size={24} className="text-primary" />
               </div>
               <div className="h-px w-12 bg-border" />
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('performance.badge')}</p>
            </div>
            <div className="space-y-2">
               <h2 className="text-5xl font-display font-black uppercase leading-none text-foreground tracking-tight">
                 {t.rich('performance.title', {
                   elite: (chunks) => <span className="text-primary italic">{chunks}</span>
                 })}
               </h2>
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-3">
                 <Sparkles size={14} className="text-primary animate-pulse" /> {t('performance.stream_status')} {isLoading ? t('performance.status_syncing') : t('performance.status_optimal')}
               </p>
            </div>
          </div>
          
          <div className="flex items-center gap-10 bg-muted/50 border border-border rounded-[2.5rem] px-10 py-8 shadow-inner">
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground">{t('performance.roi_current')}</span>
              <span className="text-5xl font-display font-black text-foreground leading-none">
                {isLoading ? '---' : `+${performance?.summary.roi || '0.0'}%`}
              </span>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground">{t('performance.win_rate')}</span>
              <span className="text-5xl font-display font-black text-primary leading-none">
                {isLoading ? '---' : `${performance?.summary.win_rate || '0.0'}%`}
              </span>
            </div>
          </div>
        </div>

        
        {/* Zen Elite High-Performance Chart */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 h-[300px] w-full flex items-end justify-between gap-4 lg:gap-8 px-4"
        >
          {displayData.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-8 group/bar h-full justify-end">
              <div className="w-full relative flex flex-col items-center justify-end h-full">
                {/* Background Shadow Track */}
                <div className="absolute inset-0 w-full bg-muted/50 rounded-2xl pointer-events-none border border-border" />
                
                <motion.div 
                  custom={val > 0 ? (val / (Math.max(...displayData) || 100)) * 100 : 2}
                  variants={barVariants}
                  className={cn(
                    "w-full rounded-[1.5rem] transition-all duration-500 relative z-10 shadow-2xl flex flex-col items-center justify-start pt-4 overflow-hidden",
                    val > 0 ? "bg-foreground group-hover/bar:bg-primary shadow-border/50 group-hover/bar:shadow-primary/20" : "bg-slate-200"
                  )} 
                >
                  <TrendingUp size={12} className="text-background/50 mb-2 group-hover/bar:text-primary-foreground group-hover/bar:animate-bounce transition-colors" />
                  
                  {/* Value Tooltip (Zen Elite) */}
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-background/10 to-transparent pointer-events-none" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover/bar:opacity-100 transition-all pb-6 scale-75 group-hover/bar:scale-100 z-20 pointer-events-none">
                    <div className="bg-foreground text-background text-[10px] font-black px-6 py-3 rounded-xl shadow-2xl whitespace-nowrap uppercase tracking-widest border border-border">
                      +{val}% {t('stats.roi')}
                    </div>
                  </div>
                </motion.div>
              </div>
              <div className="flex flex-col items-center gap-3">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest group-hover/bar:text-foreground transition-colors">
                  {displayLabels[i]}
                </span>
                <div className="w-1.5 h-1.5 bg-border group-hover/bar:bg-primary transition-colors rounded-full shadow-inner" />
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </Mounted>
  );
}
