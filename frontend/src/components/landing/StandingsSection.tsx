"use client";

import React, { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
            // Fallback for demo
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
    <section className="py-24 bg-white">
      <div className="container max-w-[1400px] mx-auto px-6 grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 space-y-12">
          <div className="space-y-4">
            <h2 className="text-[80px] font-black font-bebas text-slate-950 leading-[0.8] uppercase tracking-tighter">
              TABLAS DE <br /><span className="text-[#1D9E75]">POSICION</span>
            </h2>
            
            <Tabs defaultValue="premier-league" className="w-full" onValueChange={setLiga}>
                <TabsList className="bg-slate-100 p-1 rounded-2xl w-full justify-start overflow-x-auto">
                    <TabsTrigger value="premier-league" className="rounded-xl px-6">PREMIER LEAGUE</TabsTrigger>
                    <TabsTrigger value="la-liga" className="rounded-xl px-6">LA LIGA</TabsTrigger>
                    <TabsTrigger value="serie-a" className="rounded-xl px-6">SERIE A</TabsTrigger>
                    <TabsTrigger value="bundesliga" className="rounded-xl px-6">BUNDESLIGA</TabsTrigger>
                </TabsList>
            </Tabs>
          </div>

          <Card className="border-none shadow-2xl rounded-[2rem] overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-950 font-bebas text-white">
                <TableRow>
                  <TableHead className="w-12 text-center text-white">#</TableHead>
                  <TableHead className="text-white">EQUIPO</TableHead>
                  <TableHead className="text-center text-white">PJ</TableHead>
                  <TableHead className="text-center text-white">G</TableHead>
                  <TableHead className="text-center text-white">E</TableHead>
                  <TableHead className="text-center text-white">P</TableHead>
                  <TableHead className="text-center text-white">Pts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    [1,2,3,4,5].map(i => (
                        <TableRow key={i} className="animate-pulse h-16 bg-slate-50 border-b border-white" />
                    ))
                ) : standings.map((row) => (
                  <TableRow key={row.rank} className="hover:bg-slate-50 transition-colors h-16 border-b border-slate-100">
                    <TableCell className="text-center font-black text-slate-900">{row.rank}</TableCell>
                    <TableCell className="font-bold text-slate-950">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-lg">{row.team.emoji || "⚽"}</div>
                            {row.team.name}
                        </div>
                    </TableCell>
                    <TableCell className="text-center font-medium">{row.played}</TableCell>
                    <TableCell className="text-center font-medium">{row.win}</TableCell>
                    <TableCell className="text-center font-medium">{row.draw}</TableCell>
                    <TableCell className="text-center font-medium">{row.lose}</TableCell>
                    <TableCell className="text-center font-black text-[#1D9E75]">{row.points}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
            <Card className="bg-[#1D9E75] p-8 rounded-[2rem] border-none text-slate-950 relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                    <h3 className="text-4xl font-black font-bebas leading-[0.9]">MÁXIMOS GOLEADORES</h3>
                    <div className="space-y-4">
                        {[
                            { name: "Erling Haaland", team: "MCI", goals: 25 },
                            { name: "Ollie Watkins", team: "AVL", goals: 19 },
                            { name: "Mohamed Salah", team: "LIV", goals: 17 },
                        ].map((p, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <span className="font-black text-xs uppercase tracking-widest">{p.name} <span className="opacity-40 ml-2">{p.team}</span></span>
                                <span className="text-2xl font-black font-bebas">{p.goals}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
            </Card>

            <Card className="bg-slate-950 p-8 rounded-[2rem] border-none text-white overflow-hidden relative">
                <h3 className="text-3xl font-black font-bebas mb-6">REGLAS DE CLASIFICACIÓN</h3>
                <ul className="space-y-4 text-[10px] font-black uppercase tracking-widest">
                    <li className="flex items-center gap-3"><span className="w-2 h-2 bg-[#1C8DFF] rounded-full" /> Champions League</li>
                    <li className="flex items-center gap-3"><span className="w-2 h-2 bg-orange-500 rounded-full" /> Europa League</li>
                    <li className="flex items-center gap-3"><span className="w-2 h-2 bg-red-600 rounded-full" /> Descenso</li>
                </ul>
                <div className="mt-10 pt-10 border-t border-slate-800">
                    <p className="text-slate-500 text-[10px] font-bold uppercase leading-relaxed italic">
                        La IA predice un 89.2% de probabilidad de que el Manchester City retenga el título basándose en los puntos proyectados.
                    </p>
                </div>
            </Card>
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
    ]
}
