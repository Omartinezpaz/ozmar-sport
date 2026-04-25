'use client';

import { motion } from 'framer-motion';
import { Activity, BarChart3 } from 'lucide-react';
import { useRevealAnimation } from '@/components/ui/PageTransition';

const MONTHS = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
const DATA = [35, 45, 30, 60, 50, 85, 70, 95, 80, 110, 90, 120];

export function MonthlyPerformanceChart() {
  const reveal = useRevealAnimation(0.2);

  return (
    <motion.section {...reveal} className="elite-card-brutalist lg:p-12 relative overflow-hidden group">
      <div className="absolute inset-0 elite-radar-bg opacity-30 pointer-events-none" />
      <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mb-20">
        <div className="space-y-3">
          <div className="flex items-center gap-3 mb-4">
             <div className="w-10 h-10 bg-slate-950 text-white flex items-center justify-center shadow-[3px_3px_0px_0px_#1D9E75]">
                <BarChart3 size={20} />
             </div>
             <p className="elite-label text-primary font-black tracking-[0.4em]">Historical Data Stream</p>
          </div>
          <h2 className="text-6xl elite-heading leading-none">Rendimiento <span className="text-primary">Global</span></h2>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-3">
            <Activity size={14} className="text-primary" /> ROI Proyectado v4.2 // Q1-Q4 Status: Optimal
          </p>
        </div>
        
        <div className="flex items-center gap-10 bg-slate-950 text-white px-8 py-6 shadow-[8px_8px_0px_0px_#1D9E75]">
          <div className="flex flex-col gap-1">
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">Promedio Mensual</span>
            <span className="text-4xl elite-heading text-white">
              +{(DATA.reduce((a, b) => a + b, 0) / DATA.length).toFixed(1)}%
            </span>
          </div>
          <div className="w-px h-12 bg-white/10" />
          <div className="flex flex-col gap-1">
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">Confianza</span>
            <span className="text-4xl elite-heading text-white">94.2%</span>
          </div>
        </div>
      </div>
      
      <div className="relative z-10 h-80 w-full flex items-end justify-between gap-3 lg:gap-6 px-2">
        {DATA.map((val, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-6 group/bar h-full justify-end">
            <div className="w-full relative flex flex-col items-center justify-end h-[80%]">
              <div className="absolute inset-y-0 w-[1px] bg-slate-950/5 group-hover/bar:bg-primary/20 transition-colors" />
              
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${(val / 120) * 100}%` }}
                transition={{ delay: i * 0.05 + 0.5, duration: 1.2, ease: "circOut" }}
                className="w-full bg-slate-950/10 border-x border-t border-slate-950/20 group-hover/bar:bg-slate-950 group-hover/bar:border-slate-950 transition-all duration-500 relative z-10" 
              >
                {/* Value Tooltip */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover/bar:opacity-100 transition-all pb-4 scale-75 group-hover/bar:scale-100 z-20">
                  <div className="bg-primary text-slate-950 text-[10px] font-black px-4 py-2 shadow-[4px_4px_0px_0px_#000] whitespace-nowrap uppercase tracking-widest">
                    +{val}% ROI
                  </div>
                </div>

                {/* Scanline effect on active bar */}
                <div className="absolute inset-0 elite-scanline opacity-0 group-hover/bar:opacity-30 transition-opacity" />
              </motion.div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-black text-slate-950/30 uppercase tracking-widest group-hover/bar:text-slate-950 transition-colors font-barlow">
                {MONTHS[i]}
              </span>
              <div className="w-1.5 h-1.5 bg-slate-950/10 group-hover/bar:bg-primary transition-colors rotate-45" />
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
