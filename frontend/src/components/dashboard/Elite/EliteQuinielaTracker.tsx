'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Trophy, ChevronRight } from 'lucide-react';

interface Quiniela {
  id: string | number;
  name?: string;
  [key: string]: any;
}

interface EliteQuinielaTrackerProps {
  quinielas?: Quiniela[];
}

export function EliteQuinielaTracker({ quinielas }: EliteQuinielaTrackerProps) {
  return (
    <div className="bg-slate-950 p-12 relative overflow-hidden group shadow-[16px_16px_0px_0px_#1D9E75]">
      <div className="elite-scanline opacity-10" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 -translate-y-32 translate-x-32 rounded-full blur-[100px] group-hover:bg-primary/20 transition-all duration-1000" />
      
      <div className="relative z-10 space-y-12">
        <div className="flex items-center justify-between border-b border-white/10 pb-10">
          <div className="space-y-2">
            <h3 className="text-5xl elite-heading text-white">Quiniela</h3>
            <p className="elite-label text-primary opacity-60 uppercase tracking-[0.3em]">Live Monitoring</p>
          </div>
          <div className="w-14 h-14 bg-white/5 border border-white/10 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(29,158,117,0.3)]">
            <Trophy className="text-primary" size={28} />
          </div>
        </div>
        
        {quinielas && quinielas.length > 0 ? (
          <div className="space-y-10">
            {quinielas.slice(0, 2).map((q: any) => (
              <div key={q.id || q.quiniela_id} className="space-y-6">
                <div className="flex justify-between items-end">
                   <div>
                     <p className="elite-label text-white/30 mb-2">Jornada Activa</p>
                     <h4 className="text-3xl elite-heading text-white/90">{q.quiniela_name || 'Pro Series'}</h4>
                   </div>
                   <div className="text-right">
                     <span className="text-4xl elite-heading text-primary leading-none">
                       {q.points ?? 0}
                       <span className="text-xl text-white/20 ml-2">PTS</span>
                     </span>
                     <p className="elite-label text-primary/40 text-[9px] mt-1">
                       Puesto #{q.rank || '--'} de {q.total_participants || '--'}
                     </p>
                   </div>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-none overflow-hidden relative border border-white/5">
                   <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: q.total_participants ? `${Math.min(100, ((q.total_participants - (q.rank || q.total_participants) + 1) / q.total_participants) * 100)}%` : '50%' }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="h-full bg-primary" 
                   />
                   <div className="absolute inset-0 elite-scanline opacity-30" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            <p className="text-white/40 text-sm font-bold uppercase tracking-[0.2em] leading-relaxed font-barlow">
              No tienes quinielas activas bajo monitoreo. Inicia una sesión para comenzar el seguimiento.
            </p>
            <Link href="/dashboard/quinielas" className="group relative w-full h-20 bg-primary text-slate-950 font-black font-bebas text-2xl flex items-center justify-center gap-4 overflow-hidden shadow-[8px_8px_0px_0px_rgba(255,255,255,0.05)]">
              <div className="absolute inset-0 bg-white translate-y-[101%] group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 flex items-center gap-4">
                NUEVA QUINIELA <ChevronRight size={24} />
              </span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
