'use client';
import { useState, useEffect } from 'react';
import { Terminal, Cpu, Activity, Signal, LayoutGrid, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardSkeleton() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <div className="space-y-12 lg:space-y-20 animate-pulse px-2 relative overflow-hidden">
      {/* 📡 GLOBAL DECORATIVE LOADING EFFECTS */}
      <div className="absolute inset-0 pointer-events-none z-0 elite-radar-bg opacity-[0.03]" />
      
      {/* Hero Skeleton - Elite Console Style */}
      <div className="space-y-8 pt-4 relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-slate-950 dark:bg-primary/20 border-4 border-slate-950 flex items-center justify-center">
            <Terminal size={20} className="text-primary opacity-40" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-3 w-48 bg-slate-200 dark:bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
              <div className="h-2 w-32 bg-primary/20" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="h-24 md:h-32 w-full max-w-4xl bg-slate-100 dark:bg-white/5 border-[8px] border-slate-950 shadow-[15px_15px_0px_0px_rgba(29,158,117,0.1)] relative overflow-hidden">
             <div className="absolute top-2 left-2 flex gap-2">
               {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 bg-primary/20" />)}
             </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-4 w-full max-w-xl bg-slate-100 dark:bg-white/5 border-l-4 border-primary/40 pl-4" />
          </div>
        </div>
      </div>
      
      {/* Stats Grid Skeleton - Tactical Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 bg-white dark:bg-slate-900 border-4 border-slate-950 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.1)] relative overflow-hidden p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 border-2 border-slate-950" />
              <div className="h-2 w-16 bg-primary/10" />
            </div>
            <div className="space-y-3">
              <div className="h-2 w-20 bg-muted/40" />
              <div className="h-10 w-32 bg-slate-200 dark:bg-white/10" />
            </div>
            <div className="absolute bottom-0 right-0 p-2 opacity-5">
              <Cpu size={40} />
            </div>
          </div>
        ))}
      </div>
      
      {/* Main Content Skeleton - Tactical Split Grid */}
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 relative z-10">
        <div className="lg:col-span-8 space-y-16">
          {/* Chart/Analysis Skeleton */}
          <div className="bg-white dark:bg-slate-950 border-[8px] border-slate-950 shadow-[20px_20px_0px_0px_rgba(29,158,117,0.15)] relative overflow-hidden">
            <div className="bg-slate-950 p-6 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <Activity size={18} className="text-primary/40" />
                <div className="h-6 w-48 bg-white/10" />
              </div>
              <div className="flex gap-2">
                {[1, 2].map(i => <div key={i} className="w-8 h-8 bg-white/5 border-2 border-white/10" />)}
              </div>
            </div>
            
            <div className="p-10 space-y-12">
              <div className="h-64 flex items-end justify-between gap-6 px-4">
                 {Array(15).fill(0).map((_, i) => (
                   <div 
                     key={i} 
                     className="flex-1 bg-primary/10 border-t-2 border-primary/20 relative group" 
                     style={{ height: mounted ? `${30 + Math.random() * 50}%` : '50%' }} 
                   >
                     <div className="absolute inset-0 bg-primary/5 elite-scanline opacity-20" />
                   </div>
                 ))}
              </div>
              <div className="flex justify-between border-t-2 border-slate-950/5 pt-6">
                <div className="h-3 w-32 bg-muted/40" />
                <div className="h-3 w-48 bg-muted/40" />
              </div>
            </div>
          </div>

          {/* Predictions Table Skeleton */}
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-2 h-10 bg-primary" />
              <div className="h-10 w-64 bg-slate-200 dark:bg-white/10 border-2 border-slate-950" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-white dark:bg-slate-900 border-4 border-slate-950 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)] flex items-center px-8 gap-8">
                   <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 border-2 border-slate-950 shrink-0" />
                   <div className="flex-1 space-y-3">
                      <div className="h-4 w-1/3 bg-slate-200 dark:bg-white/10" />
                      <div className="h-2 w-1/4 bg-muted/40" />
                   </div>
                   <div className="h-8 w-24 bg-primary/10 border-2 border-primary/20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 space-y-12">
          {/* Tracker/Terminal Skeleton */}
          <div className="bg-slate-950 p-0 border-[6px] border-slate-950 shadow-[15px_15px_0px_0px_rgba(0,0,0,0.2)] overflow-hidden">
            <div className="bg-primary/10 border-b-2 border-primary/20 p-6 flex justify-between">
              <div className="h-4 w-32 bg-primary/30" />
              <Signal size={14} className="text-primary/40" />
            </div>
            <div className="p-8 space-y-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="space-y-4 border-l-2 border-white/5 pl-6">
                  <div className="h-6 w-3/4 bg-white/5" />
                  <div className="h-1.5 w-full bg-white/5" />
                  <div className="flex justify-between items-center">
                    <div className="h-2 w-16 bg-white/10" />
                    <div className="h-4 w-12 bg-primary/20" />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-white/5 border-t-2 border-white/10">
               <div className="h-10 w-full bg-primary/20" />
            </div>
          </div>

          {/* Tools Grid Skeleton */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="h-3 w-32 bg-muted/40 uppercase tracking-widest font-black text-[9px]">ACTIVE_UTILITIES</div>
              <LayoutGrid size={12} className="text-muted-foreground/30" />
            </div>
            <div className="grid grid-cols-1 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-white dark:bg-slate-900 border-2 border-slate-950 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)] flex items-center px-6 gap-4">
                   <div className="w-10 h-10 bg-slate-100 dark:bg-white/5 border border-slate-950 shrink-0" />
                   <div className="h-3 w-1/2 bg-slate-200 dark:bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


