'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  ShieldCheck, 
  AlertCircle, 
  ArrowUpRight, 
  Info,
  Filter,
  BarChart3,
  Dna
} from 'lucide-react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  CartesianGrid
} from 'recharts';
import { useAuthStore } from "@/hooks/useAuth";
import { apiClient } from '@/lib/api';
import useSWR from 'swr';

import RadarFilters, { FilterState } from '@/components/value-bets/RadarFilters';

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export default function ValueBetsPage() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const [filters, setFilters] = useState<FilterState>({
    league: null,
    minEv: 5,
    minOdds: 1.1,
    maxOdds: null,
    lineupConfirmed: false
  });

  const queryParams = new URLSearchParams();
  if (filters.league) queryParams.set('league', filters.league);
  queryParams.set('min_ev', (filters.minEv / 100).toString());
  queryParams.set('min_odds', filters.minOdds.toString());
  if (filters.lineupConfirmed) queryParams.set('lineup_confirmed', 'true');

  const { data: valueData, isLoading } = useSWR(`/value-bets/active?${queryParams.toString()}`, fetcher, {
    refreshInterval: 60000 
  });
  
  const user = useAuthStore((state) => state.user);
  const isPro = user?.role === 'pro' || user?.role === 'elite' || user?.role === 'admin';

  if (!mounted || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-[#1D9E75]/20 rounded-full border-2 border-[#1D9E75]/40 border-t-[#1D9E75] animate-spin mb-4"></div>
            <p className="text-slate-400 font-medium">Sincronizando modelos Dixon-Coles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3 font-bebas uppercase tracking-tighter">
            <TrendingUp className="text-[#1D9E75]" /> Motor de <span className="text-[#1D9E75]">Value Bets</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm font-medium">Detección de ineficiencias matemáticas en cuotas de mercado.</p>
        </div>
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-white/5 rounded-xl text-slate-300 text-sm hover:bg-slate-800 transition-colors">
              <Filter size={16} /> Filtros
           </button>
           <div className="h-8 w-px bg-white/5"></div>
           <div className="bg-[#1D9E75]/10 border border-[#1D9E75]/20 rounded-xl px-4 py-2 flex items-center gap-2">
              <ShieldCheck className="text-[#1D9E75]" size={16} />
              <span className="text-[#1D9E75] text-sm font-black uppercase font-bebas tracking-wider">
                 {isPro ? 'ACCESO PRO/ELITE' : 'ACCESO LIMITADO'}
              </span>
           </div>
        </div>
      </div>

      {/* Radar Filters */}
      <RadarFilters 
         leagues={Array.from(new Set((valueData?.bets || []).map((b: any) => b.competition)))} 
         onFilterChange={setFilters} 
      />

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Yield Mensual Estimado</p>
            <div className="flex items-end gap-3">
               <span className="text-4xl font-black text-white">+14.2%</span>
               <div className="flex items-center text-[#1D9E75] text-xs font-bold mb-1">
                  <ArrowUpRight size={14} /> +2.4% hoy
               </div>
            </div>
            <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-gradient-to-r from-[#1D9E75] to-emerald-400 w-3/4"></div>
            </div>
         </div>

         <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Valor Medio Detectado</p>
            <div className="flex items-end gap-3">
               <span className="text-4xl font-black text-[#1D9E75]">+{valueData?.scan?.avg_ev || 0}%</span>
               <span className="text-slate-500 text-xs mb-1">vs Mercado</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-4 uppercase font-bold tracking-wider italic">Ineficiencias en +18 ligas Pro.</p>
         </div>

         <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm relative overflow-hidden">
            <div className="relative z-10">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Alertas de Valor Hoy</p>
                <div className="flex items-end gap-3">
                    <span className="text-4xl font-black text-white">{valueData?.bets?.length || 0}</span>
                    <span className="bg-[#1D9E75]/10 text-[#1D9E75] text-[10px] px-2 py-0.5 rounded-full border border-[#1D9E75]/20 mb-1.5 font-bold uppercase">Sincronizado</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-4 uppercase font-bold tracking-wider">
                   {valueData?.scan?.timestamp ? `Actualizado hace ${Math.round((new Date().getTime() - new Date(valueData?.scan?.timestamp).getTime()) / 60000)} min.` : 'Escaneando mercado...'}
                </p>
            </div>
            <BarChart3 className="absolute -bottom-2 -right-2 text-[#1D9E75]/10 w-24 h-24 rotate-12" />
         </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Scatter Chart: Value vs Prob */}
        <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-md">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-white flex items-center gap-2 font-bebas uppercase tracking-wider">
                 <Target className="text-rose-500" size={18} /> Dispersión de Valor (Edge%)
              </h3>
              <div className="flex items-center gap-4 text-[10px] text-slate-500 font-black">
                 <div className="flex items-center gap-1"><div className="w-2 h-2 bg-[#1D9E75] rounded-full"></div> HIGH VALUE</div>
                 <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> MEDIUM</div>
              </div>
           </div>
           
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                       type="number" 
                       dataKey="model_prob" 
                       name="Probabilidad IA" 
                       unit="%" 
                       stroke="#64748b" 
                       fontSize={10} 
                       tickLine={false} 
                       axisLine={false}
                    />
                    <YAxis 
                       type="number" 
                       dataKey="ev" 
                       name="Valor Esperado" 
                       unit="%" 
                       stroke="#64748b" 
                       fontSize={10} 
                       tickLine={false} 
                       axisLine={false}
                    />
                    <ZAxis type="number" dataKey="market_odds" range={[100, 500]} name="Cuota" />
                    <Tooltip 
                       content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                             const item = payload[0].payload;
                             return (
                                <div className="bg-slate-950 border border-white/10 p-4 rounded-2xl shadow-2xl backdrop-blur-xl">
                                   <p className="text-white font-black text-sm mb-1 uppercase font-bebas tracking-wide">{item.teams}</p>
                                   <p className="text-slate-500 text-[10px] font-bold uppercase mb-3">{item.competition}</p>
                                   <div className="space-y-1.5">
                                      <div className="flex justify-between gap-8 text-[11px]">
                                         <span className="text-slate-500 font-bold uppercase tracking-tighter">Valor (EV):</span>
                                         <span className="text-[#1D9E75] font-black">+{item.ev}%</span>
                                      </div>
                                      <div className="flex justify-between gap-8 text-[11px]">
                                         <span className="text-slate-500 font-bold uppercase tracking-tighter">Prob. IA:</span>
                                         <span className="text-blue-400 font-black">{item.model_prob}%</span>
                                      </div>
                                      <div className="flex justify-between gap-8 text-[11px]">
                                         <span className="text-slate-500 font-bold uppercase tracking-tighter">Cuota:</span>
                                         <span className="text-white font-black">{item.market_odds}</span>
                                      </div>
                                   </div>
                                </div>
                             );
                          }
                          return null;
                       }}
                    />
                    <Scatter name="Picks" data={valueData?.bets || []}>
                       {valueData?.bets?.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.ev > 12 ? '#1D9E75' : '#3b82f6'} fillOpacity={0.6} stroke={entry.ev > 12 ? '#1D9E75' : '#3b82f6'} strokeWidth={2} />
                       ))}
                    </Scatter>
                 </ScatterChart>
              </ResponsiveContainer>
           </div>
           <p className="text-center text-[10px] text-slate-500 mt-4 italic font-medium uppercase tracking-widest">El tamaño de la burbuja representa la cuota de mercado.</p>
        </div>

        {/* Placeholder for ROI chart since we need more data */}
        <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-md">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-white flex items-center gap-2 font-bebas uppercase tracking-wider">
                 <TrendingUp className="text-[#1D9E75]" size={18} /> Curva de ROI Semanal
              </h3>
           </div>
           <div className="h-[300px] w-full flex items-center justify-center bg-white/[0.02] rounded-2xl border border-white/5 border-dashed">
              <div className="text-center p-8">
                 <BarChart3 className="mx-auto text-slate-800 mb-4" size={40} />
                 <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Historial de ROI en Desarrollo</p>
                 <p className="text-slate-600 text-[9px] mt-2 max-w-[200px] mx-auto uppercase font-bold tracking-tight">Esta métrica requiere datos históricos de tus apuestas liquidadas bajo el motor Elite.</p>
              </div>
           </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-slate-900/50 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-sm">
         <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
            <h3 className="font-black text-white flex items-center gap-2 font-bebas text-xl uppercase tracking-wider">
               <Dna size={18} className="text-blue-400" /> Lista de Señales (+EV)
            </h3>
            <div className="text-[10px] text-[#1D9E75] font-black uppercase tracking-[0.2em]">Oportunidades Filtradas</div>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-white/[0.02]">
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">PARTIDO</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">MERCADO</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">CUOTA</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">PROB. IA</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">VALOR (EV)</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">STAKE</th>
                     <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">ACCIÓN</th>
                  </tr>
               </thead>
               <tbody>
                  {valueData?.bets?.map((bet: any, i: number) => (
                     <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                        <td className="p-4 text-white font-bold text-sm">
                           <div className="flex flex-col">
                              <span className="uppercase font-bebas tracking-wide text-lg">{bet.teams}</span>
                              <div className="flex items-center gap-2">
                                 <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{bet.competition}</span>
                                 {bet.advanced_context?.lineup_confirmed && (
                                    <span className="text-[8px] bg-[#1D9E75]/20 text-[#1D9E75] px-1 rounded font-black border border-[#1D9E75]/30">LINEUP ✅</span>
                                 )}
                              </div>
                           </div>
                        </td>
                        <td className="p-4">
                           <span className="bg-blue-500/10 text-blue-400 text-[9px] px-2 py-1 rounded border border-blue-500/20 font-black uppercase tracking-tighter">
                              {bet.pick}
                           </span>
                        </td>
                        <td className="p-4 text-white font-black">{bet.market_odds}</td>
                        <td className="p-4 text-slate-300 font-bold">{bet.model_prob}%</td>
                        <td className="p-4">
                           <div className="flex flex-col">
                              <span className={`font-black text-lg ${bet.ev > 0 ? 'text-[#1D9E75]' : 'text-rose-500'}`}>
                                 {bet.ev > 0 ? '+' : ''}{bet.ev}%
                              </span>
                              {bet.advanced_context?.xg_advantage > 0 && (
                                 <span className="text-[9px] text-blue-400 font-bold uppercase">xG: +{bet.advanced_context.xg_advantage}</span>
                              )}
                           </div>
                        </td>
                        <td className="p-4 text-center">
                           <div className="flex flex-col items-center">
                              <span className="text-[#1D9E75] font-black text-lg">{bet.staking?.stake_units}u</span>
                              <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">
                                 {bet.staking?.strategy === 'moderate_50' ? 'MODERADO (50%)' : 
                                  bet.staking?.strategy === 'conservative_25' ? 'CONSERVADOR (25%)' :
                                  'AGRESIVO (75%)'}
                              </span>
                           </div>
                        </td>
                        <td className="p-4 text-center">
                           <button className="p-2 hover:bg-white/10 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                              <Info size={18} className="text-slate-500" />
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
      
      {/* Risk Alert */}
      <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-6 flex items-start gap-4">
         <AlertCircle className="text-amber-500 shrink-0 mt-1" />
         <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-wider">
            <strong className="text-amber-500 block mb-1">GESTIÓN DE RIESGO ESTRATÉGICO:</strong>
            El Valor Esperado (+EV) es un modelo estadístico de probabilidad a largo plazo. No garantiza resultados en eventos individuales. Recomendamos el uso fraccionado del Stake (Unidades) basado en Kelly Criterion para suavizar la varianza del mercado.
         </p>
      </div>

    </div>
  );
}
