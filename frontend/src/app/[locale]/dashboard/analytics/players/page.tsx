'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, Users, Flame, Snowflake, Activity, Target } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/hooks/useAuth';
import { useBettingSlip } from '@/hooks/useBettingSlip';
import { toast } from 'sonner';

const fetchPlayerPerformance = async (url: string) => {
  // En un caso real haríamos: const res = await apiClient.get(url); return res.data;
  // Como aún no tenemos jugadores en DB, forzamos un id para que traiga la data mock
  const res = await fetch('/api/v1/analytics/player/1/performance');
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
};

export default function PlayerPerformancePage() {
  const user = useAuthStore((state) => state.user);
  const [searchQuery, setSearchQuery] = useState('');
  const { addPick } = useBettingSlip();

  const { data: player, isLoading } = useSWR(
    '/api/v1/analytics/player/1/performance',
    fetchPlayerPerformance
  );

  return (
    <div className="font-barlow space-y-8 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <Link href="/dashboard" className="text-slate-400 hover:text-white flex items-center gap-2 mb-4 text-sm font-bold uppercase tracking-widest transition-colors">
          <ChevronLeft size={16} /> Volver al Dashboard
        </Link>
        <h1 className="text-4xl font-black font-bebas text-white uppercase tracking-tighter flex items-center gap-3">
          <Users className="text-emerald-500" size={32} />
          Desempeño Individual (MVP)
        </h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">
          Métricas avanzadas de jugador para scouting y quinielas
        </p>
      </div>

      {/* Buscador */}
      <Card className="bg-[#0f172a] border-white/10">
        <CardContent className="p-6 flex gap-4">
          <input 
            type="text" 
            placeholder="Buscar jugador (Ej. Erling Haaland)..." 
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-emerald-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase px-6 py-3 rounded-xl transition-colors">
            Buscar
          </button>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      )}

      {player && (
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Perfil y Métricas Clave */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-[#0f172a] border-white/10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <Users size={120} />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-emerald-500 flex items-center justify-center overflow-hidden">
                    {player.player_info.avatar ? (
                      <img src={player.player_info.avatar} alt={player.player_info.name} className="w-full h-full object-cover" />
                    ) : (
                      <Users size={40} className="text-slate-500" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black font-bebas text-white tracking-wide">{player.player_info.name}</h2>
                    <p className="text-emerald-400 font-bold uppercase tracking-widest text-sm">{player.player_info.team}</p>
                    <p className="text-slate-400 font-medium text-xs mt-1">{player.player_info.position}</p>
                  </div>
                  <div className="ml-auto">
                    {player.form_trend === 'hot' && (
                      <div className="flex items-center gap-2 bg-amber-500/20 text-amber-500 px-4 py-2 rounded-full font-black uppercase text-xs border border-amber-500/30">
                        <Flame size={16} /> Racha Positiva
                      </div>
                    )}
                    {player.form_trend === 'cold' && (
                      <div className="flex items-center gap-2 bg-blue-500/20 text-blue-400 px-4 py-2 rounded-full font-black uppercase text-xs border border-blue-500/30">
                        <Snowflake size={16} /> Racha Negativa
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Minutos / Partido</p>
                    <p className="text-2xl font-black text-white">{player.averages.avg_minutes}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Goles / Partido</p>
                    <p className="text-2xl font-black text-white">{player.averages.avg_goals}</p>
                  </div>
                  <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 text-center">
                    <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">xG / Partido</p>
                    <p className="text-2xl font-black text-emerald-400">{player.averages.avg_xg}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Precisión Pases</p>
                    <p className="text-2xl font-black text-white">{player.averages.pass_accuracy}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Últimos Partidos */}
            <Card className="bg-[#0f172a] border-white/10">
              <CardHeader>
                <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tighter flex items-center gap-2">
                  <Activity size={20} className="text-blue-500" /> Rendimiento Reciente (Últimos 5)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {player.last_matches.map((m: any, i: number) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                      <span className="font-bold text-sm text-slate-300 w-1/2 truncate">{m.fixture}</span>
                      <div className="flex gap-6 w-1/2 justify-end text-center">
                        <div>
                          <p className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">Goles</p>
                          <p className="font-black text-white text-lg">{m.goals}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase tracking-widest text-emerald-500 font-bold">xG</p>
                          <p className="font-black text-emerald-400 text-lg">{m.xg}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions Panel */}
          <div className="space-y-6">
            <Card className="bg-[#1D9E75]/10 border-[#1D9E75]/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#1D9E75] font-black font-bebas text-xl uppercase">
                  <Target size={20} /> Acción Rápida
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-slate-400">
                  Agrega selecciones de jugador a tu quiniela basadas en su rendimiento actual.
                </p>
                
                <button 
                  onClick={() => {
                    addPick({
                      match_id: 1, // Placeholder
                      pick_type: 'player_prop',
                      selected_outcome: 'anytime_goalscorer',
                      actual_odds: 2.10,
                      notes: `MVP Trend: ${player.player_info.name}`
                    });
                    toast.success('Prop bet añadida a Mi Quiniela');
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-widest rounded-xl transition-colors shadow-lg shadow-emerald-500/20"
                >
                  + Apostar a Gol (Anytime)
                </button>

                <button 
                  onClick={() => {
                    addPick({
                      match_id: 1, // Placeholder
                      pick_type: 'player_prop',
                      selected_outcome: 'over_0.5_xg',
                      actual_odds: 1.75,
                      notes: `xG Analysis: ${player.player_info.name}`
                    });
                    toast.success('Prop bet añadida a Mi Quiniela');
                  }}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 text-white font-black text-sm uppercase tracking-widest rounded-xl transition-colors border border-white/10"
                >
                  + Over 0.5 xG
                </button>
              </CardContent>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}
