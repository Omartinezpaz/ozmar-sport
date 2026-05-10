'use client';

import { History, TrendingUp, TrendingDown, Minus, Activity, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface H2HSnapshotProps {
  h2h: any;
  homeTeam: string;
  awayTeam: string;
}

export default function H2HSnapshot({ h2h, homeTeam, awayTeam }: H2HSnapshotProps) {
  if (!h2h) return null;

  const winsA = h2h.summary.team_a_wins;
  const winsB = h2h.summary.team_b_wins;
  const draws = h2h.summary.draws;
  const total = winsA + winsB + draws || 1;

  const winRateA = (winsA / total) * 100;
  const winRateB = (winsB / total) * 100;
  const drawRate = (draws / total) * 100;

  return (
    <div className="bg-white border border-slate-200 rounded-[3rem] p-12 lg:p-16 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 relative overflow-hidden group">
      {/* 🚀 Zen Elite Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-16 border-b border-slate-50 pb-10">
         <div className="space-y-4">
            <h3 className="text-4xl font-display font-black text-slate-900 flex items-center gap-6 uppercase tracking-tight leading-none">
              <History className="text-primary" size={32} /> HISTORIAL_DIRECTO <span className="text-slate-200 italic font-medium font-body lowercase">h2h</span>
            </h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">DOMINIO_HISTÓRICO_Y_TENDENCIA_ALPHA</p>
         </div>
         <div className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl flex items-center gap-4 shadow-xl shadow-slate-200 group-hover:bg-primary transition-all duration-700">
            <Zap size={18} className="text-primary animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">PROCESAMIENTO_DATA_STREAM</span>
         </div>
      </div>

      <div className="space-y-20 relative z-10">
        {/* 📊 Institutional Dominance Bar */}
        <div className="space-y-8">
           <div className="flex justify-between items-end px-4">
              <div className="flex flex-col gap-2">
                 <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{homeTeam.toUpperCase()}</span>
                 <p className="text-5xl font-display font-black text-primary leading-none italic">{winsA}W</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DRAWS</span>
                 <p className="text-4xl font-display font-black text-slate-300 leading-none">{draws}D</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                 <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{awayTeam.toUpperCase()}</span>
                 <p className="text-5xl font-display font-black text-slate-900 leading-none italic">{winsB}W</p>
              </div>
           </div>
           
           <div className="h-6 w-full flex bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-1.5 shadow-inner relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${winRateA}%` }}
                transition={{ duration: 1.2, ease: "circOut" }}
                className="bg-primary h-full rounded-l-full relative"
              />
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${drawRate}%` }}
                transition={{ duration: 1.2, delay: 0.1, ease: "circOut" }}
                className="bg-slate-200 h-full relative"
              />
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${winRateB}%` }}
                transition={{ duration: 1.2, delay: 0.2, ease: "circOut" }}
                className="bg-slate-900 h-full rounded-r-full relative"
              />
              {/* Markers */}
              <div className="absolute inset-0 flex justify-between px-2 items-center pointer-events-none opacity-20">
                 {[1,2,3,4,5,6,7,8,9].map(i => <div key={i} className="w-px h-full bg-white/40" />)}
              </div>
           </div>
        </div>

        {/* 📈 Institutional Form Trend Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 pt-16 border-t border-slate-50">
           {/* HOME TEAM FORM */}
           <div className="space-y-8">
              <div className="flex items-center gap-6">
                 <div className="w-1.5 h-8 bg-primary rounded-full" />
                 <div>
                    <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">FORMA_OPERATIVA: {homeTeam.toUpperCase()}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">ÚLTIMOS_5_ENCUENTROS_SINCRO</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 {[1,1,0,-1,1].map((r, i) => (
                    <motion.div 
                      key={i}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border font-display font-black text-2xl transition-all duration-500 shadow-sm",
                        r === 1 ? 'bg-primary text-white border-primary shadow-primary/20 scale-110' : 
                        r === 0 ? 'bg-slate-50 border-slate-100 text-slate-300' : 
                        'bg-slate-900 text-white border-slate-800'
                      )}
                    >
                       {r === 1 ? 'W' : r === 0 ? 'D' : 'L'}
                    </motion.div>
                 ))}
              </div>
           </div>

           {/* AWAY TEAM FORM */}
           <div className="space-y-8">
              <div className="flex items-center gap-6">
                 <div className="w-1.5 h-8 bg-slate-900 rounded-full" />
                 <div>
                    <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">FORMA_OPERATIVA: {awayTeam.toUpperCase()}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">ÚLTIMOS_5_ENCUENTROS_SINCRO</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 {[1,0,0,1,1].map((r, i) => (
                    <motion.div 
                      key={i}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 + 0.5 }}
                      className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border font-display font-black text-2xl transition-all duration-500 shadow-sm",
                        r === 1 ? 'bg-primary text-white border-primary shadow-primary/20 scale-110' : 
                        r === 0 ? 'bg-slate-50 border-slate-100 text-slate-300' : 
                        'bg-slate-900 text-white border-slate-800'
                      )}
                    >
                       {r === 1 ? 'W' : r === 0 ? 'D' : 'L'}
                    </motion.div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* 🧬 Decorative Mechanical Detail */}
      <div className="absolute bottom-0 right-0 p-12 opacity-[0.02] pointer-events-none group-hover:scale-125 transition-transform duration-1000">
         <ShieldCheck size={250} className="text-slate-900" />
      </div>
    </div>
  );
}
