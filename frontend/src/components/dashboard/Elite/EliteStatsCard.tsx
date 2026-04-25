'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRevealAnimation } from '@/components/ui/PageTransition';

interface EliteStatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  trend?: 'up' | 'down' | 'neutral';
  index?: number;
}

export function EliteStatsCard({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  bg, 
  trend,
  index = 0 
}: EliteStatsCardProps) {
  const reveal = useRevealAnimation(index * 0.1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <motion.div 
      {...reveal}
      className="elite-card-brutalist group !p-6 flex flex-col justify-between min-h-[160px] relative overflow-hidden"
    >
      {/* Telemetry Background */}
      <div className="absolute inset-0 elite-scanline opacity-10 pointer-events-none" />
      <div className="absolute -top-4 -right-4 opacity-[0.05] group-hover:opacity-[0.15] transition-opacity group-hover:rotate-12 duration-500 pointer-events-none">
        <Icon size={120} />
      </div>
      
      <div className="relative z-10 flex items-start justify-between">
        <div className={cn(
          "w-12 h-12 flex items-center justify-center border-2 border-slate-950 dark:border-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] group-hover:shadow-none transition-all", 
          bg
        )}>
          <Icon className={cn(color, "group-hover:scale-110 transition-transform")} size={22} />
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <div className="text-[8px] font-mono font-black text-muted-foreground/40 uppercase tracking-[0.2em]">
            NODE_0x{mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'}
          </div>
          {trend === 'up' && (
            <div className="bg-emerald-500/10 text-emerald-500 px-2 py-1 border border-emerald-500/20 elite-heading text-[9px] flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(16,185,129,0.2)]">
              +SISTEMA <ArrowUpRight size={10} />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-8 flex items-end justify-between">
        <div>
          <p className="elite-label mb-1 text-[9px] opacity-60 tracking-[0.2em]">{title}</p>
          <h3 className="text-4xl elite-heading leading-none group-hover:text-primary transition-colors">{value}</h3>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1.5 justify-end mb-1">
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            <span className="text-[8px] font-mono text-primary/70 font-black tracking-widest">SYNC</span>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground/40">{mounted ? (Math.random() * 10 + 5).toFixed(1) : '--.-'}ms</span>
        </div>
      </div>
    </motion.div>
  );
}
