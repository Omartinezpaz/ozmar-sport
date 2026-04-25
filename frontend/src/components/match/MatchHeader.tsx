'use client';

import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface MatchHeaderProps {
  match: any;
}

export default function MatchHeader({ match }: MatchHeaderProps) {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';

  return (
    <div className="relative bg-slate-900 border border-white/5 rounded-[3rem] p-8 md:p-12 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#1D9E7515,transparent_70%)] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Competition Info */}
        <div className="flex flex-col items-center gap-2">
           <Badge variant="outline" className="bg-white/5 border-white/10 text-[#1D9E75] font-black uppercase tracking-[0.2em] px-4 py-1.5">
             {match.competition.name}
           </Badge>
           <div className="flex items-center gap-4 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1.5"><Calendar size={12}/> {format(new Date(match.scheduled_at), 'PPP', { locale: es })}</span>
              <span className="flex items-center gap-1.5"><Clock size={12}/> {format(new Date(match.scheduled_at), 'p')}</span>
              {match.venue && <span className="flex items-center gap-1.5"><MapPin size={12}/> {match.venue}</span>}
           </div>
        </div>

        {/* Score & Teams */}
        <div className="w-full flex items-center justify-between gap-4 md:gap-12">
          {/* Home Team */}
          <div className="flex-1 flex flex-col items-center md:items-end gap-4">
             <div className="w-20 h-20 md:w-32 md:h-32 bg-white/5 rounded-full border border-white/10 flex items-center justify-center p-4 group hover:border-[#1D9E75]/50 transition-all">
                <img src={match.home_team.logo_url} alt={match.home_team.name} className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all" />
             </div>
             <h2 className="text-xl md:text-3xl font-black font-bebas text-white uppercase tracking-tighter text-center md:text-right">
                {match.home_team.name}
             </h2>
          </div>

          {/* Result / Time */}
          <div className="flex flex-col items-center gap-4 min-w-[120px]">
             {isLive || isFinished ? (
               <div className="flex flex-col items-center">
                  <div className="text-6xl md:text-8xl font-black font-bebas text-white tracking-tighter flex items-center gap-4">
                    <span>{match.score_home}</span>
                    <span className="text-slate-700 text-4xl">:</span>
                    <span>{match.score_away}</span>
                  </div>
                  {isLive && (
                    <Badge className="bg-red-500 text-white font-black animate-pulse px-4 py-1 rounded-full mt-4">
                      {match.minute}' LIVE
                    </Badge>
                  )}
                  {isFinished && (
                    <Badge variant="secondary" className="bg-white/10 text-slate-400 font-black px-4 py-1 rounded-full mt-4">
                      FINALIZADO
                    </Badge>
                  )}
               </div>
             ) : (
               <div className="flex flex-col items-center gap-2">
                  <div className="text-4xl md:text-6xl font-black font-bebas text-slate-700 uppercase italic">VS</div>
                  <Badge variant="outline" className="border-[#1D9E75]/30 text-[#1D9E75] font-black mt-2">PRE-MATCH</Badge>
               </div>
             )}
          </div>

          {/* Away Team */}
          <div className="flex-1 flex flex-col items-center md:items-start gap-4">
             <div className="w-20 h-20 md:w-32 md:h-32 bg-white/5 rounded-full border border-white/10 flex items-center justify-center p-4 group hover:border-[#1D9E75]/50 transition-all">
                <img src={match.away_team.logo_url} alt={match.away_team.name} className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all" />
             </div>
             <h2 className="text-xl md:text-3xl font-black font-bebas text-white uppercase tracking-tighter text-center md:text-left">
                {match.away_team.name}
             </h2>
          </div>
        </div>

        {/* xG Metrics (if available) */}
        {(match.home_xg || match.away_xg) && (
          <div className="flex items-center gap-10 pt-4 border-t border-white/5 w-full justify-center">
             <div className="text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">xG Local</p>
                <p className="text-xl font-black font-bebas text-emerald-500">{match.home_xg?.toFixed(2)}</p>
             </div>
             <div className="text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">xG Total</p>
                <p className="text-2xl font-black font-bebas text-white">{( (match.home_xg || 0) + (match.away_xg || 0) ).toFixed(2)}</p>
             </div>
             <div className="text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">xG Visita</p>
                <p className="text-xl font-black font-bebas text-emerald-500">{match.away_xg?.toFixed(2)}</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
