"use client";

import React, { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";

import { useTranslations } from "next-intl";

interface StandingRow {
  rank: number;
  team: { name: string, logo?: string, emoji?: string };
  played: number;
  win: number;
  draw: number;
  lose: number;
  goals_for: number;
  goals_against: number;
  points: number;
}

export const StandingsSection: React.FC = () => {
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [liga, setLiga] = useState("premier-league");
  const [loading, setLoading] = useState(true);
  const t = useTranslations('landing.sections.standings');
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    const loadStandings = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/v1/standings/${liga}`);
        if (response.ok) {
          const json = await response.json();
          if (json.data && json.data.length > 0) {
            setStandings(json.data);
          } else {
            setStandings(getMockStandings(liga));
          }
        } else {
          setStandings(getMockStandings(liga));
        }
      } catch (err) {
        setStandings(getMockStandings(liga));
      } finally {
        setLoading(false);
      }
    };
    loadStandings();
  }, [liga]);

  return (
    <section ref={ref} className="py-32 bg-slate-950 relative overflow-hidden">
      {/* 🚀 Gamer Elite Tactical Decorators */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/[0.03] rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[120px] pointer-events-none" />
      
      <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-16">
          
          {/* 📊 Main Standings Content */}
          <div className="lg:col-span-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-4 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em]">{t('badge')}</span>
                </div>
                <h2 className="text-7xl md:text-8xl font-black font-display text-white leading-[0.8] uppercase tracking-tighter">
                  {t('title_main')} <span className="text-emerald-500 italic">{t('title_main_highlight')}</span>
                </h2>
              </div>
              
              <Tabs defaultValue="premier-league" className="w-full md:w-auto" onValueChange={setLiga}>
                <TabsList className="bg-slate-900/80 p-2 border border-white/5 rounded-2xl h-16 backdrop-blur-2xl shadow-2xl">
                  <TabsTrigger value="premier-league" className="rounded-xl px-8 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[10px] font-black tracking-[0.2em] h-full">PREMIER</TabsTrigger>
                  <TabsTrigger value="la-liga" className="rounded-xl px-8 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[10px] font-black tracking-[0.2em] h-full">LA LIGA</TabsTrigger>
                  <TabsTrigger value="serie-a" className="rounded-xl px-8 data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-950 text-slate-500 transition-all uppercase text-[10px] font-black tracking-[0.2em] h-full">SERIE A</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              className="group bg-slate-900/40 backdrop-blur-xl rounded-[3rem] overflow-hidden border border-white/5 relative"
            >
              {/* Corner tactical decorator */}
              <div className="absolute top-0 right-0 w-24 h-24 opacity-20 pointer-events-none">
                <div className="absolute top-8 right-8 w-1 h-1 rounded-full bg-emerald-500" />
                <div className="absolute top-8 right-12 w-8 h-px bg-emerald-500/40" />
                <div className="absolute top-12 right-8 w-px h-8 bg-emerald-500/40" />
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-900/60 font-display text-white">
                    <TableRow className="border-white/5 hover:bg-transparent h-16">
                      <TableHead className="w-16 text-center text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.rank')}</TableHead>
                      <TableHead className="text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.team')}</TableHead>
                      <TableHead className="text-center text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.played')}</TableHead>
                      <TableHead className="text-center text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.win')}</TableHead>
                      <TableHead className="text-center text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.draw')}</TableHead>
                      <TableHead className="text-center text-slate-500 uppercase text-[9px] font-black tracking-widest">{t('table.lose')}</TableHead>
                      <TableHead className="text-center text-emerald-500 uppercase text-[9px] font-black tracking-widest">{t('table.points')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence mode="wait">
                      {loading ? (
                        [1,2,3,4,5,6,7,8].map(i => (
                          <TableRow key={i} className="h-20 border-b border-white/5">
                            <TableCell colSpan={7}><div className="h-8 bg-white/5 rounded-full animate-pulse mx-4" /></TableCell>
                          </TableRow>
                        ))
                      ) : standings.map((row, idx) => (
                        <motion.tr 
                          key={row.rank}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="hover:bg-emerald-500/[0.05] transition-all duration-500 h-20 border-b border-white/5 group/row relative overflow-hidden"
                        >
                          {/* 📡 Row Scanner Effect */}
                          <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500/0 group-hover/row:bg-emerald-500 transition-colors duration-500" />
                          <motion.div 
                            animate={{ x: ["-100%", "200%"] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: idx * 0.2 }}
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/[0.03] to-transparent pointer-events-none opacity-0 group-hover/row:opacity-100"
                          />

                          <TableCell className="text-center font-display font-black text-slate-500 text-xl group-hover/row:text-emerald-500 transition-colors">{row.rank}</TableCell>
                          <TableCell className="font-bold text-white">
                            <div className="flex items-center gap-4 group-hover/row:translate-x-2 transition-transform duration-500">
                              <div className="w-10 h-10 rounded-xl bg-slate-800/50 border border-white/10 flex items-center justify-center text-xl shadow-inner group-hover/row:border-emerald-500/30 transition-colors relative overflow-hidden">
                                 {row.team.emoji || "⚽"}
                                 <motion.div 
                                   animate={{ top: ["-100%", "200%"] }}
                                   transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                   className="absolute left-0 w-full h-1 bg-emerald-500/20 blur-sm"
                                 />
                              </div>
                              <span className="uppercase tracking-tight font-display font-black text-lg group-hover/row:text-emerald-400 transition-colors">{row.team.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-display font-black text-slate-400 group-hover/row:text-slate-200 transition-colors">{row.played}</TableCell>
                          <TableCell className="text-center font-display font-black text-slate-400 group-hover/row:text-slate-200 transition-colors">{row.win}</TableCell>
                          <TableCell className="text-center font-display font-black text-slate-400 group-hover/row:text-slate-200 transition-colors">{row.draw}</TableCell>
                          <TableCell className="text-center font-display font-black text-slate-400 group-hover/row:text-slate-200 transition-colors">{row.lose}</TableCell>
                          <TableCell className="text-center font-display font-black text-emerald-500 text-2xl group-hover/row:scale-110 transition-transform">{row.points}</TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          </div>

          {/* 🏁 Sidebar Analytics */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
              className="bg-emerald-500 p-10 rounded-[2.5rem] text-slate-950 relative overflow-hidden shadow-2xl group"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]" />
              <div className="relative z-10 space-y-8">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-[0.5em] opacity-60">Performance Node</span>
                  <h3 className="text-4xl font-display font-black leading-none uppercase tracking-tighter">{t('sidebar.top_scorers')}</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { name: "Erling Haaland", team: "MCI", goals: 25 },
                    { name: "Ollie Watkins", team: "AVL", goals: 19 },
                    { name: "Mohamed Salah", team: "LIV", goals: 17 },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-5 bg-slate-950/5 rounded-2xl border border-slate-950/10 hover:bg-slate-950/10 transition-all group/item">
                      <div className="flex flex-col">
                        <span className="font-display font-black text-sm uppercase tracking-wider">{p.name}</span>
                        <span className="text-[9px] font-black uppercase opacity-40 tracking-widest">{p.team}</span>
                      </div>
                      <span className="text-4xl font-display font-black tracking-tighter group-hover/item:scale-110 transition-transform">{p.goals}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-900/40 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/5 text-white overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <div className="w-12 h-12 border-t-2 border-r-2 border-emerald-500" />
              </div>
              
              <h3 className="text-2xl font-display font-black mb-8 text-white uppercase tracking-widest">{t('sidebar.zone_markers')}</h3>
              <ul className="space-y-6 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                <li className="flex items-center gap-4 group/li">
                  <span className="w-3 h-3 bg-emerald-500 rounded shadow-[0_0_12px_rgba(16,185,129,0.5)] group-hover/li:scale-125 transition-transform" /> 
                  <span className="group-hover/li:text-slate-300 transition-colors">{t('sidebar.champions')}</span>
                </li>
                <li className="flex items-center gap-4 group/li">
                  <span className="w-3 h-3 bg-blue-500 rounded shadow-[0_0_12px_rgba(59,130,246,0.5)] group-hover/li:scale-125 transition-transform" /> 
                  <span className="group-hover/li:text-slate-300 transition-colors">{t('sidebar.europa')}</span>
                </li>
                <li className="flex items-center gap-4 group/li">
                  <span className="w-3 h-3 bg-red-600 rounded shadow-[0_0_12px_rgba(220,38,38,0.5)] group-hover/li:scale-125 transition-transform" /> 
                  <span className="group-hover/li:text-slate-300 transition-colors">{t('sidebar.relegation')}</span>
                </li>
              </ul>

              <div className="mt-12 pt-10 border-t border-white/5">
                <div className="flex items-start gap-4 p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse mt-1.5 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <p className="text-slate-400 text-[10px] font-black uppercase leading-relaxed italic tracking-widest">
                    {t('sidebar.neural_prediction', { prob: '89.2', team: 'Manchester City' })}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

const getMockStandings = (liga: string) => {
  return [
    { rank: 1, team: { name: "Manchester City", emoji: "🏙️" }, played: 32, win: 24, draw: 5, lose: 3, goals_for: 78, goals_against: 28, points: 77 },
    { rank: 2, team: { name: "Arsenal", emoji: "🔫" }, played: 32, win: 23, draw: 5, lose: 4, goals_for: 75, goals_against: 30, points: 74 },
    { rank: 3, team: { name: "Liverpool", emoji: "🔴" }, played: 32, win: 21, draw: 8, lose: 3, goals_for: 70, goals_against: 32, points: 71 },
    { rank: 4, team: { name: "Aston Villa", emoji: "🦁" }, played: 32, win: 18, draw: 6, lose: 8, goals_for: 66, goals_against: 49, points: 60 },
    { rank: 5, team: { name: "Tottenham", emoji: "🐓" }, played: 31, win: 18, draw: 6, lose: 7, goals_for: 65, goals_against: 45, points: 60 },
    { rank: 6, team: { name: "Newcastle", emoji: "🏰" }, played: 32, win: 15, draw: 5, lose: 12, goals_for: 69, goals_against: 52, points: 50 },
    { rank: 7, team: { name: "Man United", emoji: "😈" }, played: 31, win: 15, draw: 4, lose: 12, goals_for: 45, goals_against: 46, points: 49 },
    { rank: 8, team: { name: "West Ham", emoji: "⚒️" }, played: 33, win: 13, draw: 9, lose: 11, goals_for: 52, goals_against: 58, points: 48 },
  ]
}
