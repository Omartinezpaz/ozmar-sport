'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChevronLeft, Swords, Activity, ArrowUpRight, ArrowDownRight, Target, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/hooks/useAuth';
import { useBettingSlip, BettingPickInput } from '@/hooks/useBettingSlip';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

// --- API FETCHERS ---
const fetchTeams = async (q: string) => {
  if (q.length < 2) return [];
  try {
    const response = await apiClient.get<{ data: any[] }>(`/teams/search?q=${q}`);
    return response.data.data;
  } catch (error) {
    console.error('Error searching teams:', error);
    return [];
  }
};

const fetchH2H = async ([url, teamAId, teamBId]: [string, string, string]) => {
  if (!teamAId || !teamBId) return null;
  try {
    const response = await apiClient.get<any>(`${url}?team_a_id=${teamAId}&team_b_id=${teamBId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching H2H data:', error);
    throw error;
  }
};

export default function H2HAnalyticsPage() {
  const user = useAuthStore((state) => state.user);
  const [teamA, setTeamA] = useState<{ id: string, name: string } | null>(null);
  const [teamB, setTeamB] = useState<{ id: string, name: string } | null>(null);
  const { addPick } = useBettingSlip();

  const { data: h2hData, isLoading } = useSWR(
    teamA && teamB ? ['/api/v1/analytics/h2h', teamA.id, teamB.id] : null,
    fetchH2H
  );

  return (
    <div className="font-barlow space-y-8 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <Link href="/dashboard" className="text-slate-400 hover:text-white flex items-center gap-2 mb-4 text-sm font-bold uppercase tracking-widest transition-colors">
          <ChevronLeft size={16} /> Volver al Dashboard
        </Link>
        <h1 className="text-4xl font-black font-bebas text-white uppercase tracking-tighter flex items-center gap-3">
          <Swords className="text-blue-500" size={32} />
          Historial Head-to-Head (H2H)
        </h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">
          Análisis predictivo basado en enfrentamientos directos históricos
        </p>
      </div>

      {/* Selectores */}
      <Card className="bg-[#0f172a] border-white/10">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-5 gap-4 items-center">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Equipo Local (A)</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-blue-500"
                onChange={(e) => setTeamA({ id: e.target.value, name: e.target.options[e.target.selectedIndex].text })}
                defaultValue=""
              >
                <option value="" disabled>Seleccionar equipo...</option>
                <option value="1">Manchester City</option>
                <option value="3">Real Madrid</option>
              </select>
            </div>
            
            <div className="flex justify-center text-slate-500">
              <div className="bg-white/5 p-3 rounded-full border border-white/10">
                <Swords size={20} />
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Equipo Visitante (B)</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-red-500"
                onChange={(e) => setTeamB({ id: e.target.value, name: e.target.options[e.target.selectedIndex].text })}
                defaultValue=""
              >
                <option value="" disabled>Seleccionar equipo...</option>
                <option value="2">Arsenal FC</option>
                <option value="3">Real Madrid</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}

      {!teamA || !teamB ? (
        <div className="py-20 text-center text-slate-500 font-bold uppercase tracking-widest">
          Selecciona dos equipos para analizar su historial.
        </div>
      ) : h2hData && (
        <div className="grid lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* Summary Card */}
            <Card className="bg-[#0f172a] border-white/10 overflow-hidden">
              <CardContent className="p-8">
                <h3 className="text-xl font-black font-bebas text-white uppercase tracking-tighter mb-6">Resumen del Enfrentamiento</h3>
                
                {/* Barras Apiladas */}
                <div className="flex h-10 rounded-xl overflow-hidden mb-8 font-black text-sm">
                  <div 
                    className="bg-blue-500 flex items-center justify-center text-white transition-all"
                    style={{ width: `${(h2hData.summary.team_a_wins / h2hData.summary.total_matches) * 100}%` }}
                  >
                    {Math.round((h2hData.summary.team_a_wins / h2hData.summary.total_matches) * 100)}%
                  </div>
                  <div 
                    className="bg-slate-600 flex items-center justify-center text-white transition-all"
                    style={{ width: `${(h2hData.summary.draws / h2hData.summary.total_matches) * 100}%` }}
                  >
                    {Math.round((h2hData.summary.draws / h2hData.summary.total_matches) * 100)}%
                  </div>
                  <div 
                    className="bg-red-500 flex items-center justify-center text-white transition-all"
                    style={{ width: `${(h2hData.summary.team_b_wins / h2hData.summary.total_matches) * 100}%` }}
                  >
                    {Math.round((h2hData.summary.team_b_wins / h2hData.summary.total_matches) * 100)}%
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-4xl font-black font-bebas text-blue-500">{h2hData.summary.team_a_wins}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Victorias<br/>{h2hData.summary.team_a_name}</div>
                  </div>
                  <div>
                    <div className="text-4xl font-black font-bebas text-slate-400">{h2hData.summary.draws}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Empates</div>
                  </div>
                  <div>
                    <div className="text-4xl font-black font-bebas text-red-500">{h2hData.summary.team_b_wins}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Victorias<br/>{h2hData.summary.team_b_name}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline de Partidos */}
            <Card className="bg-[#0f172a] border-white/10">
              <CardHeader>
                <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tighter">Últimos Encuentros (Liga)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {h2hData.recent_matches.map((match: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                    <div className="text-xs font-bold text-slate-400 w-24">
                      {new Date(match.date).toLocaleDateString()}
                    </div>
                    <div className={`flex-1 text-right font-black uppercase text-sm ${match.winner === match.home_team ? 'text-blue-400' : 'text-slate-300'}`}>
                      {match.home_team}
                    </div>
                    <div className="px-6 py-2 mx-4 bg-black/40 rounded-lg text-lg font-black font-bebas text-white tracking-widest">
                      {match.score}
                    </div>
                    <div className={`flex-1 text-left font-black uppercase text-sm ${match.winner === match.away_team ? 'text-red-400' : 'text-slate-300'}`}>
                      {match.away_team}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Quick Actions / Betting Insights */}
            <Card className="bg-[#1D9E75]/10 border-[#1D9E75]/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#1D9E75] font-black font-bebas text-xl uppercase">
                  <Target size={20} /> Apuestas Sugeridas
                </CardTitle>
                <CardDescription className="text-xs font-bold uppercase text-slate-400 tracking-widest">
                  Basado en tendencias H2H recientes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-4 bg-[#0f172a]/80 rounded-xl border border-white/5">
                  <p className="text-sm font-bold text-white mb-1">🏠 Victoria Local</p>
                  <p className="text-xs text-slate-400 mb-3">Ventaja local del {Math.round(h2hData.trends.home_advantage * 100)}% en este H2H.</p>
                  <button 
                    onClick={() => {
                      addPick({
                        match_id: 0, // Placeholder
                        pick_type: 'match_result',
                        selected_outcome: 'home_win',
                        confidence: 'medium',
                        label: 'Victoria Local'
                      });
                      toast.success('Apuesta añadida a Mi Quiniela');
                    }}
                    className="w-full py-2 bg-[#1D9E75]/20 hover:bg-[#1D9E75] text-[#1D9E75] hover:text-slate-950 font-black text-xs uppercase tracking-widest rounded-lg transition-colors border border-[#1D9E75]/30"
                  >
                    + Añadir a Quiniela
                  </button>
                </div>
                
                <div className="p-4 bg-[#0f172a]/80 rounded-xl border border-white/5">
                  <p className="text-sm font-bold text-white mb-1">🔥 Dominio Absoluto</p>
                  <p className="text-xs text-slate-400 mb-3">{h2hData.summary.team_a_name} domina los últimos enfrentamientos.</p>
                  <button 
                    onClick={() => {
                      addPick({
                        match_id: 0, // Placeholder
                        pick_type: '1X2',
                        selected_outcome: 'home_win',
                        actual_odds: 1.85,
                        suggested_stake: 1.0,
                        notes: `Análisis H2H Pro: ${h2hData.summary.team_a_name}`
                      });
                      toast.success('Apuesta añadida a Mi Quiniela');
                    }}
                    className="w-full py-2 bg-[#1D9E75]/20 hover:bg-[#1D9E75] text-[#1D9E75] hover:text-slate-950 font-black text-xs uppercase tracking-widest rounded-lg transition-colors border border-[#1D9E75]/30"
                  >
                    + Añadir a Quiniela
                  </button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Activity size={16} className="text-blue-500" /> Métricas Avanzadas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg Goles A</span>
                  <span className="text-lg font-black text-white">{h2hData.summary.team_a_avg_goals.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg Goles B</span>
                  <span className="text-lg font-black text-white">{h2hData.summary.team_b_avg_goals.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tendencia</span>
                  <span className="text-xs font-black text-amber-500 uppercase flex items-center"><ArrowUpRight size={14}/> Goles al Alza</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
