'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { History, TrendingUp, TrendingDown, Minus } from 'lucide-react';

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

  return (
    <Card className="bg-[#0f172a] border-white/5">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
          <History size={18} className="text-blue-500" /> Historial Directo (H2H)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bar H2H */}
        <div className="space-y-2">
           <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">
              <span>{homeTeam} ({winsA})</span>
              <span>Empates ({draws})</span>
              <span>{awayTeam} ({winsB})</span>
           </div>
           <div className="h-3 w-full flex rounded-full overflow-hidden border border-white/5">
              <div className="bg-[#1D9E75] h-full transition-all duration-1000" style={{ width: `${(winsA/total)*100}%` }} />
              <div className="bg-slate-700 h-full transition-all duration-1000" style={{ width: `${(draws/total)*100}%` }} />
              <div className="bg-blue-600 h-full transition-all duration-1000" style={{ width: `${(winsB/total)*100}%` }} />
           </div>
        </div>

        {/* Form Trend */}
        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
           <div>
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-3">Racha Local</p>
              <div className="flex gap-1.5">
                 {[1,1,0,-1,1].map((r, i) => (
                    <div key={i} className={`w-6 h-6 rounded-md flex items-center justify-center border ${r === 1 ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-500' : r === 0 ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-red-500/20 border-red-500/30 text-red-500'}`}>
                       {r === 1 ? <TrendingUp size={12} /> : r === 0 ? <Minus size={12} /> : <TrendingDown size={12} />}
                    </div>
                 ))}
              </div>
           </div>
           <div>
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-3">Racha Visita</p>
              <div className="flex gap-1.5">
                 {[1,0,0,1,1].map((r, i) => (
                    <div key={i} className={`w-6 h-6 rounded-md flex items-center justify-center border ${r === 1 ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-500' : r === 0 ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-red-500/20 border-red-500/30 text-red-500'}`}>
                       {r === 1 ? <TrendingUp size={12} /> : r === 0 ? <Minus size={12} /> : <TrendingDown size={12} />}
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
