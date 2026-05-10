'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Clock } from 'lucide-react';

interface MatchTimelineProps {
  events: any[];
  homeTeamId: number;
}

export default function MatchTimeline({ events, homeTeamId }: MatchTimelineProps) {
  if (!events || events.length === 0) return (
     <div className="py-20 text-center bg-white/5 rounded-[2.5rem] border border-white/10 border-dashed">
        <Clock className="mx-auto text-slate-700 mb-4" size={40} />
        <p className="text-slate-500 font-black font-bebas text-xl uppercase tracking-widest">Esperando inicio del partido</p>
     </div>
  );

  return (
    <Card className="bg-[#0f172a] border-white/10">
      <CardHeader>
        <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
           <Activity size={20} className="text-emerald-500" /> Línea de Tiempo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-700 before:to-transparent">
          {events.map((event, i) => {
             const isHome = event.team_id === homeTeamId;
             return (
                <div key={i} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}>
                   {/* Icon */}
                   <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-slate-900 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      {event.type === 'goal' ? '⚽' : event.type === 'card' ? '🟨' : '🔄'}
                   </div>
                   {/* Content */}
                   <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all ${isHome ? 'md:text-right' : 'md:text-left'}`}>
                      <div className={`flex items-center gap-4 ${isHome ? 'md:flex-row-reverse' : ''} mb-1`}>
                         <time className="font-bebas text-2xl font-black text-[#1D9E75]">{event.minute}&apos;</time>
                         <div className="text-white font-black text-xs uppercase truncate">{event.player_name}</div>
                      </div>
                      <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                         {event.type === 'goal' ? 'GOOOOOOL!' : event.type === 'card' ? 'Tarjeta Amarilla' : 'Sustitución'}
                      </div>
                   </div>
                </div>
             );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
