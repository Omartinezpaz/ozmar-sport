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

export function QuinielaClient() {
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
    <main className="min-h-screen bg-white">
      {/* 🏟️ Hero Section - Dark Elite */}
      <section className="bg-slate-950 pt-[120px] pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        
        <div className="container max-w-[1400px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-12">
            <div className="space-y-6 text-center md:text-left">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                <Trophy className="w-5 h-5 text-emerald-500" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">COMPETICIÓN ÉLITE</span>
              </div>
              <div>
                <h1 className="text-[clamp(3.5rem,8vw,8rem)] font-black font-bebas text-white uppercase tracking-tighter leading-[0.8]">
                  QUINIELA <span className="text-emerald-500 italic">IA</span>
                </h1>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-4 max-w-xl">
                  Predice resultados con el respaldo de nuestro motor estadístico Dixon-Coles y compite por la gloria.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 bg-white/5 border border-white/10 rounded-[2.5rem] px-10 py-8 backdrop-blur-xl">
              <div className="text-center md:text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Tus Selecciones</p>
                <p className="text-5xl font-black font-bebas text-white tracking-tight leading-none">{Object.keys(picks).length} <span className="text-lg text-emerald-500 ml-1">PARTIDOS</span></p>
              </div>
              <div className="h-16 w-[1px] bg-white/10 mx-2 hidden md:block" />
              <div className="bg-emerald-500/20 p-4 rounded-2xl shadow-inner shadow-emerald-500/10">
                <Target className="text-emerald-500" size={32} />
              </div>
            </div>
          </div>

          <div className="mt-12">
            <RotatingAdBanner 
              slotName="page_interstitial" 
              variant="horizontal" 
              intervalSeconds={20}
              className="rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* 📋 Content Section - White (Intercalated) */}
      <section className="py-16 px-6 bg-white relative">
        <div className="absolute inset-0 bg-oz-grid opacity-[0.02] pointer-events-none" />
        <div className="container max-w-[1400px] mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Matches List */}
            <div className="lg:col-span-8 space-y-8">
              {isLoadingMatches ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-64 bg-slate-50 rounded-[2.5rem] animate-pulse border border-slate-100" />
                ))
              ) : upcomingMatches && upcomingMatches.length > 0 ? (
                upcomingMatches.map((match: Match) => {
                  const pred = predictions?.find(p => p.match?.id === match.id);
                  const currentPick = picks[match.id];
                  
                  return (
                    <div key={match.id} className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200/50 hover:border-emerald-500/30 transition-all duration-500 group">
                      <div className="p-4 bg-slate-950 border-b border-white/5">
                         <MatchCard match={match} compact />
                      </div>
                      <div className="p-10">
                        <div className="grid grid-cols-3 gap-6">
                          {[
                            { val: "home", label: "Local" },
                            { val: "draw", label: "Empate" },
                            { val: "away", label: "Visitante" }
                          ].map(opt => (
                            <button
                              key={opt.val}
                              onClick={() => handlePick(match.id, opt.val)}
                              className={cn(
                                "h-20 rounded-2xl font-black font-bebas text-2xl uppercase tracking-wider transition-all border-2",
                                currentPick === opt.val 
                                  ? "bg-emerald-500 border-emerald-500 text-slate-950 shadow-xl shadow-emerald-500/20 scale-[0.98]" 
                                  : "bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100 hover:border-slate-200"
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        
                        {pred && (
                          <div className="mt-8 flex items-center gap-4 p-6 bg-emerald-50 rounded-3xl border border-emerald-100/50 group-hover:bg-emerald-100/50 transition-colors duration-500">
                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-600">
                               <Brain size={20} />
                            </div>
                            <div className="text-xs font-black uppercase tracking-[0.1em] text-slate-600">
                              RECOMENDACIÓN IA: <span className="text-emerald-700">{
                                pred.home_win_prob > 0.4 ? "VICTORIA LOCAL" : pred.away_win_prob > 0.4 ? "VICTORIA VISITANTE" : "PROBABLE EMPATE"
                              }</span> 
                              <span className="mx-3 opacity-20 text-slate-400">|</span> 
                              CONFIANZA: <span className="text-emerald-600">{(pred.confidence_score).toFixed(1)}%</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-24 text-center bg-slate-50 rounded-[4rem] border border-slate-100 shadow-inner">
                   <div className="w-24 h-24 bg-white rounded-full mx-auto flex items-center justify-center shadow-xl mb-8">
                      <Calendar className="w-10 h-10 text-slate-200" />
                   </div>
                   <h3 className="text-4xl font-black font-bebas text-slate-950 uppercase tracking-tight">No hay jornadas activas</h3>
                   <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-4">Vuelve pronto para participar en la próxima quiniela Élite.</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-8">
               <div className="bg-slate-950 border border-white/10 rounded-[3rem] p-10 shadow-2xl sticky top-[120px] overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" />
                  <h3 className="text-3xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-3 mb-10">
                     <Share2 size={24} className="text-emerald-500" /> RESUMEN JUGADA
                  </h3>
                  
                  <div className="space-y-6 mb-12">
                     <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-black uppercase tracking-[0.2em]">Partidos Listos</span>
                        <span className="text-white font-black bg-white/5 px-3 py-1 rounded-lg">{Object.keys(picks).length}</span>
                     </div>
                     <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-black uppercase tracking-[0.2em]">Estado Analista</span>
                        <span className="text-emerald-500 font-black uppercase tracking-tighter italic bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">VERIFICADO</span>
                     </div>
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={createMutation.isPending || Object.keys(picks).length === 0}
                    className="w-full py-6 bg-emerald-500 hover:bg-white text-slate-950 rounded-2xl font-black font-bebas text-3xl uppercase tracking-tight shadow-2xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-20 disabled:grayscale disabled:pointer-events-none flex items-center justify-center gap-3"
                  >
                    {createMutation.isPending ? "PROCESANDO..." : (
                      <>
                        <Check size={28} strokeWidth={3} />
                        GUARDAR JORNADA
                      </>
                    )}
                  </button>

                  <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
                    <p className="text-[9px] text-slate-500 font-bold uppercase text-center tracking-[0.2em] leading-relaxed">
                       Ozmar Sport no entrega premios ni apuestas. Plataforma 100% informativa.
                    </p>
                    <p className="text-[9px] text-slate-600 font-black uppercase text-center tracking-[0.1em]">
                       AL GUARDAR ACEPTAS LOS TÉRMINOS DE COMPETENCIA ÉLITE.
                    </p>
                  </div>
               </div>

               <RotatingAdBanner 
                  slotName="dashboard_sidebar" 
                  variant="sidebar" 
                  intervalSeconds={18}
                  className="rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden"
               />
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
