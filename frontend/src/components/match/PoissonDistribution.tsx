'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Info, Zap, Activity, ShieldCheck, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from '@/lib/utils';

interface PoissonDistributionProps {
  prediction: any;
}

export default function PoissonDistribution({ prediction }: PoissonDistributionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!prediction) return null;
  if (!mounted) return (
    <div className="h-[600px] bg-slate-50 animate-pulse rounded-[4rem] border border-slate-100" />
  );

  const data1X2 = [
    { name: 'LOCAL_WIN', value: prediction.home_win_prob * 100, color: '#1D9E75' },
    { name: 'DRAW_NODE', value: prediction.draw_prob * 100, color: '#94a3b8' },
    { name: 'AWAY_WIN', value: prediction.away_win_prob * 100, color: '#0f172a' },
  ];

  const dataGoals = [
    { name: 'OVER_1.5', value: prediction.over_1_5_prob * 100, icon: Activity },
    { name: 'OVER_2.5', value: prediction.over_2_5_prob * 100, icon: Target },
    { name: 'BTTS_YES', value: prediction.btts_prob * 100, icon: Zap },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-[4rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 group">
      {/* 🚀 Institutional Header */}
      <div className="px-12 py-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
         <div className="space-y-2">
            <h3 className="text-3xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center gap-6">
              <BarChart3 size={28} className="text-primary" /> DISTRIBUCIÓN_POISSON_ALPHA
            </h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">MODELADO_ESTADÍSTICO_DIXON_COLES_v5.0</p>
         </div>
         <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 hover:text-primary transition-colors cursor-help group/info">
            <Info size={24} />
         </div>
      </div>
      
      <div className="p-12 lg:p-16 space-y-20">
        {/* 📈 Alpha Matrix Chart (1X2) */}
        <div className="space-y-12">
           <div className="flex items-center gap-6 px-4">
              <div className="w-2 h-10 bg-slate-900 rounded-full" />
              <div>
                 <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">MAPA_DE_PROBABILIDADES_1X2</p>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">PROYECCIÓN_CUÁNTICA_DE_RESULTADOS</p>
              </div>
           </div>
           
           <div className="h-[350px] w-full relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,var(--primary)_0%,transparent_70%)] opacity-[0.02] pointer-events-none" />
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={data1X2} margin={{ top: 20, right: 0, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis 
                       dataKey="name" 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900, letterSpacing: '0.2em' }} 
                    />
                    <YAxis 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} 
                       unit="%"
                    />
                    <Tooltip 
                       cursor={{ fill: '#f8fafc', opacity: 0.5 }}
                       content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                             return (
                                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-2">
                                   <p className="text-[9px] font-black text-primary uppercase tracking-widest">{payload[0].payload.name}</p>
                                   <p className="text-white font-display font-black text-4xl">{Number(payload[0].value)?.toFixed(1)}%</p>
                                </div>
                             );
                          }
                          return null;
                       }}
                    />
                    <Bar dataKey="value" radius={[16, 16, 0, 0]} barSize={80} animationDuration={1500}>
                       {data1X2.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.9} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* ⚡ Tactical Metric Nodes (Goals / BTTS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
           {dataGoals.map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="bg-white border border-slate-100 p-10 rounded-[2.5rem] text-center group/node hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 relative overflow-hidden"
              >
                 <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover/node:opacity-[0.08] group-hover/node:scale-110 transition-all duration-700">
                    <item.icon size={100} className="text-primary" />
                 </div>
                 
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mb-6 flex items-center justify-center gap-3">
                    <item.icon size={16} className="text-primary" /> {item.name}
                 </p>
                 <p className="text-6xl font-display font-black text-slate-900 group-hover/node:text-primary transition-colors leading-none italic tracking-tighter">
                    {item.value.toFixed(1)}<span className="text-slate-200 text-3xl font-sans not-italic ml-1">%</span>
                 </p>
                 
                 <div className="w-full h-2.5 bg-slate-50 rounded-full mt-10 overflow-hidden border border-slate-100 p-0.5 shadow-inner">
                    <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: `${item.value}%` }}
                       transition={{ duration: 1.5, delay: i * 0.1 }}
                       className="h-full bg-primary rounded-full relative"
                    >
                       <div className="absolute inset-0 bg-white/20 animate-pulse" />
                    </motion.div>
                 </div>
                 
                 <div className="mt-8 flex justify-center gap-2">
                    <ShieldCheck size={14} className="text-primary opacity-20" />
                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">VERIFIED_IA_PROB</span>
                 </div>
              </motion.div>
           ))}
        </div>
      </div>
    </div>
  );
}
