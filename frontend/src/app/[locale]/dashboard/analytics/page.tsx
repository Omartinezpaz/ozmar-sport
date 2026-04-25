'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, ShieldAlert, BarChart3, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';

// Fetcher para SWR
const fetchGoalTiming = async ([url, teamId]: [string, string]) => {
  if (!teamId) return null;
  const response = await apiClient.get<any>(`${url}/${teamId}/goal-timing`);
  return response.data;
};

const fetchTeams = async (q: string) => {
  const response = await apiClient.get<{ data: any[] }>(`/teams/search?q=${q}`);
  return response.data.data;
};

export default function GoalTimingPage() {
  const user = useAuthStore((state) => state.user);
  const [selectedTeam, setSelectedTeam] = useState<{ id: string, name: string }>({ id: '1', name: 'Manchester City' });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const { data, isLoading, error } = useSWR(
    user?.role !== 'free' && selectedTeam ? ['/api/v1/analytics/team', selectedTeam.id] : null,
    fetchGoalTiming
  );

  useEffect(() => {
    if (searchQuery.length >= 2) {
      fetchTeams(searchQuery).then(setSearchResults);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  if (user?.role === 'free') {
    return (
      <div className="font-barlow flex flex-col items-center justify-center py-20 text-center space-y-6">
        <ShieldAlert size={64} className="text-amber-500 mb-4" />
        <h1 className="text-4xl font-black font-bebas text-white uppercase">Acceso Restringido</h1>
        <p className="text-slate-400 max-w-md">El Análisis Temporal de Goles (Goal Timing Heatmap) es una herramienta exclusiva para usuarios Pro y Elite.</p>
        <Link href="/dashboard/upgrade" className="bg-[#1D9E75] text-slate-950 font-black font-bebas px-8 py-3 rounded-xl hover:bg-emerald-500 transition-colors">
          MEJORAR PLAN
        </Link>
      </div>
    );
  }

  const distribution = data?.distribution || [];
  const maxGoals = Math.max(...distribution.map((d: any) => d.conceded), 1);

  return (
    <div className="font-barlow space-y-8 pb-20">
      
      {/* Cabecera */}
      <div>
        <Link href="/dashboard" className="text-slate-400 hover:text-white flex items-center gap-2 mb-4 text-sm font-bold uppercase tracking-widest transition-colors">
          <ChevronLeft size={16} /> Volver al Dashboard
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6">
          <div>
            <h1 className="text-4xl font-black font-bebas text-white uppercase tracking-tighter flex items-center gap-3">
              <Clock className="text-amber-500" size={32} />
              Goal Timing Heatmap
            </h1>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">
              Análisis temporal de vulnerabilidad defensiva
            </p>
          </div>
          <div className="mt-4 md:mt-0 relative">
            <input 
              type="text"
              placeholder="Buscar equipo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#0f172a] border border-white/10 text-white font-bold rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#1D9E75] w-64"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-[#0f172a] border border-white/10 rounded-lg shadow-xl z-50 overflow-hidden">
                {searchResults.map((team) => (
                  <div 
                    key={team.id}
                    onClick={() => {
                      setSelectedTeam({ id: team.id, name: team.name });
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="p-3 hover:bg-white/5 cursor-pointer text-sm text-white font-bold border-b border-white/5 last:border-0"
                  >
                    {team.name}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 text-right">
              <Badge variant="outline" className="text-[#1D9E75] border-[#1D9E75]/30">
                {selectedTeam.name}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1D9E75]"></div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Heatmap Chart Area */}
          <Card className="lg:col-span-2 bg-[#0f172a] border-white/10">
            <CardHeader>
              <CardTitle className="font-black font-bebas tracking-wide text-2xl">Distribución de Goles Concedidos</CardTitle>
              <CardDescription className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">
                Últimos 90 días • Total: {data?.total_conceded || 0} goles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-64 mt-6">
                {distribution.length > 0 ? distribution.map((item: any, idx: number) => {
                  const height = `${(item.conceded / maxGoals) * 100}%`;
                  const color = item.conceded_percentage > 30 ? 'bg-red-500' : 
                                item.conceded_percentage > 15 ? 'bg-amber-500' : 
                                'bg-[#1D9E75]';
                  
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center justify-end group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 text-center">
                        <span className="block text-white font-black text-lg">{item.conceded}</span>
                        <span className="block text-slate-400 text-[10px]">{item.conceded_percentage}%</span>
                      </div>
                      <div 
                        className={`w-full ${color} rounded-t-sm transition-all duration-500`} 
                        style={{ height }}
                      />
                      <div className="mt-3 text-slate-500 font-bold text-[10px] uppercase tracking-tighter whitespace-nowrap">
                        {item.time_bucket}
                      </div>
                    </div>
                  );
                }) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600 font-black uppercase tracking-widest italic">
                    Sin datos suficientes
                  </div>
                )}
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/5 flex gap-4 text-xs font-bold uppercase tracking-widest text-slate-400 justify-center">
                 <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#1D9E75] rounded-sm"></span> Riesgo Bajo</div>
                 <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded-sm"></span> Riesgo Medio</div>
                 <div className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500 rounded-sm"></span> Riesgo Crítico</div>
              </div>
            </CardContent>
          </Card>

          {/* Insights Panel */}
          <div className="space-y-6">
            <Card className="bg-[#1D9E75]/10 border-[#1D9E75]/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#1D9E75] font-black font-bebas text-xl">
                  <ShieldAlert size={20} /> AI Insight
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white text-sm leading-relaxed">
                  {data?.vulnerability_insight || "Analizando patrones de juego..."}
                </p>
                <div className="mt-6 pt-4 border-t border-[#1D9E75]/20">
                  <p className="text-slate-400 text-xs font-bold mb-2 uppercase tracking-widest">Recomendación Estratégica:</p>
                  <p className="text-amber-400 text-sm italic font-medium">
                    "Considerar mercados de goles tardíos basados en la fatiga defensiva detectada."
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10">
               <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white font-black font-bebas text-xl">
                     <BarChart3 size={20} className="text-blue-500" /> Correlaciones
                  </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                  <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                     <p className="text-white text-sm font-bold">vs Sustituciones Rivales</p>
                     <p className="text-slate-400 text-xs mt-1">Análisis de impacto post-cambio táctico.</p>
                  </div>
                  <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                     <p className="text-white text-sm font-bold">Patrón de Fatiga</p>
                     <p className="text-slate-400 text-xs mt-1">Detección de caída de rendimiento físico.</p>
                  </div>
               </CardContent>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}
