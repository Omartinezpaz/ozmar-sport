"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Clock, Zap } from "lucide-react";

interface Match {
  id: number;
  home_team: { name: string, emoji?: string };
  away_team: { name: string, emoji?: string };
  score_home: number | null;
  score_away: number | null;
  status: string;
  minute: number | null;
  scheduled_at: string;
  competition: { name: string, emoji?: string, code: string };
  home_xg?: number;
  away_xg?: number;
  prediction?: { pick: string, confidence: string, odds: number };
}

export const MatchesGrid: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const loadMatches = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/v1/matches/today");
        if (response.ok) {
          const json = await response.json();
          // Filtrar partidos con competiciones desconocidas o incompletas
          const validMatches = json.data?.filter((m: any) => 
            m.competition && 
            m.competition.id !== 0
          ) || [];
          
          if (validMatches.length > 0) {
            setMatches(validMatches.slice(0, 15));
          } else {
            setMatches(getMockMatches());
          }
        } else {
          setMatches(getMockMatches());
        }
      } catch (err) {
        console.error("Error loading matches", err);
        setMatches(getMockMatches());
      } finally {
        setLoading(false);
      }
    };
    loadMatches();
  }, []);

  const filteredMatches = filter === "all" 
    ? matches 
    : matches.filter(m => m.competition?.slug?.includes(filter) || m.competition?.name?.toLowerCase().includes(filter.replace('-', ' ')));

  return (
    <section className="py-24 bg-slate-50">
      <div className="container max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="space-y-2">
            <h2 className="text-6xl font-black font-bebas text-slate-950 leading-none">RESULTADOS DEL DÍA</h2>
            <p className="text-slate-500 font-barlow tracking-widest font-bold uppercase text-xs">
              Seguimiento en tiempo real · Métricas Dixon-Coles xG
            </p>
          </div>
          
          <Tabs defaultValue="all" className="w-auto" onValueChange={setFilter}>
            <TabsList className="bg-white border border-slate-200">
              <TabsTrigger value="all">TODOS</TabsTrigger>
              <TabsTrigger value="premier-league">PREMIER</TabsTrigger>
              <TabsTrigger value="la-liga">LA LIGA</TabsTrigger>
              <TabsTrigger value="champions-league">CHAMPIONS</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-3xl" />)}
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="text-center py-20 bg-white border border-dashed border-slate-300 rounded-[2rem]">
            <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No hay partidos programados para esta liga hoy</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatches.map((match) => (
              <Card key={match.id} className="group overflow-hidden border-slate-200 hover:border-[#1D9E75] transition-all hover:shadow-xl rounded-[2rem]">
                <div className="bg-slate-950 p-4 flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase flex items-center gap-2">
                    {match.competition.emoji || "⚽"} {match.competition.name?.includes("Unknown") ? "OZMAR SPORTS ENGINE" : match.competition.name}
                  </span>
                  {match.status === "live" ? (
                    <Badge className="bg-red-600 hover:bg-red-600 animate-pulse text-[9px] px-2 py-0">LIVE {match.minute}&apos;</Badge>
                  ) : match.status === "finished" ? (
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Finalizado</span>
                  ) : (
                    <span className="text-[9px] font-bold text-[#1D9E75] uppercase tracking-widest flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {mounted ? new Date(match.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                    </span>
                  )}
                </div>
                
                <div className="p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-3xl">
                        {match.home_team.emoji || "⚽"}
                      </div>
                      <span className="text-sm font-black text-slate-950 uppercase text-center font-bebas tracking-wide">
                        {match.home_team.name}
                      </span>
                    </div>

                    <div className="px-6 flex flex-col items-center justify-center">
                      <div className="text-5xl font-black font-bebas text-slate-950 mb-1">
                        {match.score_home ?? "-"} : {match.score_away ?? "-"}
                      </div>
                      <div className="text-[10px] font-bold text-slate-300 tracking-[0.3em]">VS</div>
                    </div>

                    <div className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-3xl">
                        {match.away_team.emoji || "⚽"}
                      </div>
                      <span className="text-sm font-black text-slate-950 uppercase text-center font-bebas tracking-wide">
                        {match.away_team.name}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pb-6 border-b border-slate-100">
                    <div className="text-center">
                       <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">xG Home</div>
                       <div className="text-lg font-black font-bebas text-slate-950">
                         {Number((match as any).home_xg || (match as any).prediction?.predicted_score_home || 0).toFixed(2)}
                       </div>
                    </div>
                    <div className="text-center">
                       <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">xG Away</div>
                       <div className="text-lg font-black font-bebas text-slate-950">
                         {Number((match as any).away_xg || (match as any).prediction?.predicted_score_away || 0).toFixed(2)}
                       </div>
                    </div>
                  </div>

                  {match.prediction && (
                    <div className="mt-6">
                      <div className="flex items-center justify-between bg-[#1D9E75]/10 p-3 rounded-2xl border border-[#1D9E75]/20 group-hover:bg-[#1D9E75] group-hover:text-white transition-colors">
                        <div className="flex items-center gap-3">
                           <Zap className="w-4 h-4 text-[#1D9E75] group-hover:text-white" />
                           <span className="text-xs font-black uppercase tracking-widest">{match.prediction.pick}</span>
                        </div>
                        <span className="font-bebas text-xl font-black">@{match.prediction.odds}</span>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const getMockMatches = (): Match[] => {
  return [
    {
      id: 1,
      home_team: { name: "Manchester City", emoji: "🏙️" },
      away_team: { name: "Arsenal", emoji: "🔫" },
      score_home: 2,
      score_away: 1,
      status: "live",
      minute: 75,
      scheduled_at: new Date().toISOString(),
      competition: { name: "Premier League", emoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", code: "premier-league" },
      home_xg: 2.15,
      away_xg: 0.85,
      prediction: { pick: "Local", confidence: "Alta", odds: 1.85 }
    },
    {
      id: 2,
      home_team: { name: "Real Madrid", emoji: "👑" },
      away_team: { name: "Barcelona", emoji: "🔵" },
      score_home: null,
      score_away: null,
      status: "scheduled",
      minute: null,
      scheduled_at: new Date(Date.now() + 3600000 * 2).toISOString(),
      competition: { name: "La Liga", emoji: "🇪🇸", code: "la-liga" },
      home_xg: 1.95,
      away_xg: 1.12,
      prediction: { pick: "Ambos Marcan", confidence: "Media", odds: 1.65 }
    },
    {
      id: 3,
      home_team: { name: "Bayern Munich", emoji: "🔴" },
      away_team: { name: "B. Dortmund", emoji: "🟡" },
      score_home: 3,
      score_away: 0,
      status: "finished",
      minute: 90,
      scheduled_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      competition: { name: "Bundesliga", emoji: "🇩🇪", code: "bundesliga" },
      home_xg: 2.85,
      away_xg: 0.45,
      prediction: { pick: "Local -1.5", confidence: "Alta", odds: 2.10 }
    }
  ];
};
