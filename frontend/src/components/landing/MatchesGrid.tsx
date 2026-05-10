"use client";

import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy } from "lucide-react";
import { MatchCard } from "./MatchCard";
import { motion, AnimatePresence } from "framer-motion";

import { useTranslations } from "next-intl";

interface Match {
  id: number;
  home_team: { name: string, emoji?: string };
  away_team: { name: string, emoji?: string };
  score_home: number | null;
  score_away: number | null;
  status: string;
  minute: number | null;
  scheduled_at: string;
  competition: { name: string, emoji?: string, code: string, slug?: string };
  home_xg?: number;
  away_xg?: number;
  prediction?: { 
    pick: string; 
    confidence: string; 
    market_odds_home: number; 
    ev_value: number; 
    is_value_bet: boolean;
  };
}

export const MatchesGrid: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const t = useTranslations('landing.sections.matches.internal');

  useEffect(() => {
    setMounted(true);
    const loadMatches = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/v1/matches/today");
        if (response.ok) {
          const json = await response.json();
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
    : matches.filter(m => (m.competition as any)?.slug?.includes(filter) || m.competition?.name?.toLowerCase().includes(filter.replace('-', ' ')));

  return (
    <section id="picks" className="py-32 overflow-x-hidden relative bg-slate-950">
      {/* 🚀 Gamer Elite Tactical Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-24">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-4 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">{t('badge')}</span>
            </div>
            <h2 className="text-7xl md:text-9xl font-black font-display text-white leading-[0.8] uppercase tracking-tighter">
              {t('title')} <span className="text-emerald-500 italic">{t('title_highlight')}</span>
            </h2>
            <p className="text-slate-500 font-display font-black uppercase tracking-tight text-2xl lg:text-3xl max-w-2xl leading-none">
              {t('description')}
            </p>
          </div>
          
          <div className="w-full lg:w-auto">
            <Tabs defaultValue="all" className="w-full" onValueChange={setFilter}>
              <TabsList className="bg-slate-900/80 p-2 border border-white/5 rounded-2xl h-20 backdrop-blur-2xl shadow-2xl">
                <TabsTrigger value="all" className="rounded-xl px-12 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[12px] font-black tracking-[0.2em] h-full">{t('tabs.all')}</TabsTrigger>
                <TabsTrigger value="premier-league" className="rounded-xl px-12 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[12px] font-black tracking-[0.2em] h-full">{t('tabs.premier')}</TabsTrigger>
                <TabsTrigger value="la-liga" className="rounded-xl px-12 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[12px] font-black tracking-[0.2em] h-full">{t('tabs.la_liga')}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-[400px] bg-slate-900/40 rounded-[2.5rem] border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : filteredMatches.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="text-center py-48 bg-slate-900/20 backdrop-blur-sm border border-dashed border-white/10 rounded-[4rem]"
          >
            <Trophy className="w-24 h-24 text-slate-800 mx-auto mb-8 opacity-20" />
            <p className="text-slate-500 font-display font-black uppercase tracking-[0.5em] text-xl">{t('no_data')}</p>
          </motion.div>
        ) : (

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredMatches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </AnimatePresence>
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
      prediction: { 
        pick: "Local", 
        confidence: "Alta", 
        market_odds_home: 1.85,
        ev_value: 5.4,
        is_value_bet: true
      }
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
      prediction: { 
        pick: "Ambos Marcan", 
        confidence: "Media", 
        market_odds_home: 1.65,
        ev_value: 2.1,
        is_value_bet: false
      }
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
      prediction: { 
        pick: "Local -1.5", 
        confidence: "Alta", 
        market_odds_home: 2.10,
        ev_value: 8.2,
        is_value_bet: true
      }
    }
  ];
};
