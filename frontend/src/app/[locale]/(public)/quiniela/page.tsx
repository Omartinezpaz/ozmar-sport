"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, endpoints } from "@/lib/api";
import { useAuthStore } from "@/hooks/useAuth";
import { Match, Prediction } from "@/lib/types";
import { MatchCard } from "@/components/matches/MatchCard";
import { Trophy, Check, Brain, Share2, Target, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { RotatingAdBanner } from "@/components/ads/RotatingAdBanner";

export default function QuinielaPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [picks, setPicks] = useState<Record<number, string>>({});
  
  const { data: upcomingMatches, isLoading: isLoadingMatches } = useQuery<Match[]>({
    queryKey: ["matches", "upcoming"],
    queryFn: async () => {
      const { data } = await api.get<Match[]>("/api/v1/matches/?status=scheduled");
      return data;
    },
  });

  const { data: predictions } = useQuery<Prediction[]>({
    queryKey: ["predictions", "today"],
    queryFn: async () => {
      const { data } = await api.get<Prediction[]>(endpoints.predictions.today);
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (picksData: any[]) => {
      return await api.post("/api/v1/quinielas", {
        name: `Quiniela de ${user?.username || 'Invitado'}`,
        type: "result",
        picks: picksData
      });
    },
    onSuccess: () => {
      alert("¡Quiniela guardada con éxito! 🎯");
      setPicks({});
    }
  });

  const handlePick = (matchId: number, result: string) => {
    setPicks(prev => ({ ...prev, [matchId]: result }));
  };

  const handleSubmit = () => {
    if (!user) {
      alert("Debes iniciar sesión para guardar tu quiniela.");
      return;
    }
    const formattedPicks = Object.entries(picks).map(([id, res]) => ({
      match_id: Number(id),
      predicted_result: res
    }));
    createMutation.mutate(formattedPicks);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-barlow relative selection:bg-[#1D9E75]/30">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1d9e750a_1px,transparent_1px),linear-gradient(to_bottom,#1d9e750a_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1d9e7508,transparent_50%)]" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 pt-10 pb-32">
        
        {/* Header */}
        <header className="mb-12 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1D9E75] to-emerald-600 flex items-center justify-center shadow-xl shadow-[#1D9E75]/20">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-black font-bebas text-white uppercase tracking-tighter">QUINIELA <span className="text-[#1D9E75]">IA</span></h1>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Predice resultados y compite en el ranking global de analistas.</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-md">
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tus Selecciones</p>
                <p className="text-2xl font-black font-bebas text-white tracking-tight">{Object.keys(picks).length} PARTIDOS</p>
              </div>
              <div className="h-10 w-[1px] bg-white/10 mx-2" />
              <div className="bg-[#1D9E75]/10 p-2 rounded-xl">
                <Target className="text-[#1D9E75]" size={20} />
              </div>
            </div>
          </div>

          {/* 📢 Top Ad Banner */}
          <RotatingAdBanner 
            slotName="page_interstitial" 
            variant="horizontal" 
            intervalSeconds={20}
            className="rounded-3xl overflow-hidden border border-white/5"
          />
        </header>

        {/* Content */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Matches List */}
          <div className="lg:col-span-2 space-y-6">
            {isLoadingMatches ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-64 bg-white/5 rounded-3xl animate-pulse border border-white/10" />
              ))
            ) : upcomingMatches && upcomingMatches.length > 0 ? (
              upcomingMatches.map((match: Match) => {
                const pred = predictions?.find(p => p.match?.id === match.id);
                const currentPick = picks[match.id];
                
                return (
                  <div key={match.id} className="bg-slate-900/50 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md hover:border-[#1D9E75]/30 transition-all group">
                    <div className="p-2 bg-white/[0.02] border-b border-white/5">
                       <MatchCard match={match} compact />
                    </div>
                    <div className="p-8">
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { val: "home", label: "Local" },
                          { val: "draw", label: "Empate" },
                          { val: "away", label: "Visitante" }
                        ].map(opt => (
                          <button
                            key={opt.val}
                            onClick={() => handlePick(match.id, opt.val)}
                            className={cn(
                              "py-4 rounded-2xl font-black font-bebas text-xl uppercase tracking-wider transition-all border-2",
                              currentPick === opt.val 
                                ? "bg-[#1D9E75] border-[#1D9E75] text-slate-950 shadow-lg shadow-[#1D9E75]/20 scale-[0.98]" 
                                : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:border-white/10"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      
                      {pred && (
                        <div className="mt-6 flex items-center gap-3 p-4 bg-[#1D9E75]/5 rounded-2xl border border-[#1D9E75]/10">
                          <Brain className="w-5 h-5 text-[#1D9E75] shrink-0" />
                          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                            IA Sugiere: <span className="text-white">{
                              pred.home_win_prob > 0.4 ? "LOCAL" : pred.away_win_prob > 0.4 ? "VISITANTE" : "EMPATE"
                            }</span> 
                            <span className="mx-2 opacity-30">|</span> 
                            Confianza: <span className="text-[#1D9E75]">{Math.round(pred.confidence_score)}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-20 text-center bg-white/5 rounded-[3rem] border border-white/10">
                 <Calendar className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                 <h3 className="text-2xl font-black font-bebas text-white uppercase">No hay jornadas activas</h3>
                 <p className="text-slate-500 text-sm font-medium mt-2">Vuelve pronto para participar en la próxima quiniela.</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
             <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-8 backdrop-blur-xl sticky top-28">
                <h3 className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2 mb-6">
                   <Share2 size={20} className="text-[#1D9E75]" /> Resumen de Jugada
                </h3>
                
                <div className="space-y-4 mb-8">
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-bold uppercase tracking-widest">Partidos Seleccionados</span>
                      <span className="text-white font-black">{Object.keys(picks).length}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-bold uppercase tracking-widest">Estado de Cuenta</span>
                      <span className="text-[#1D9E75] font-black uppercase tracking-tighter italic">Verificada</span>
                   </div>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || Object.keys(picks).length === 0}
                  className="w-full py-5 bg-[#1D9E75] hover:bg-emerald-500 text-slate-950 rounded-2xl font-black font-bebas text-2xl uppercase tracking-tight shadow-xl shadow-[#1D9E75]/20 transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {createMutation.isPending ? "PROCESANDO..." : (
                    <>
                      <Check className="w-7 h-7" />
                      GUARDAR JORNADA
                    </>
                  )}
                </button>

                <p className="mt-4 text-[9px] text-slate-600 font-bold uppercase text-center tracking-widest leading-relaxed">
                   Al guardar aceptas los términos de competencia de Ozmar Sports. Los puntos se calculan tras el pitido final.
                </p>
             </div>

             {/* Sidebar Ad Slot */}
             <RotatingAdBanner 
                slotName="dashboard_sidebar" 
                variant="sidebar" 
                intervalSeconds={18}
                className="rounded-3xl border border-white/5 overflow-hidden"
             />
          </aside>
        </section>
      </main>
    </div>
  );
}

