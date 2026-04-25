"use client";

import React, { useEffect, useState } from "react";

interface LiveMatch {
  id: number;
  home_team: { name: string };
  away_team: { name: string };
  score_home: number;
  score_away: number;
  minute: number;
}

export const LiveTicker: React.FC = () => {
  const [matches, setMatches] = useState<LiveMatch[]>([]);

  useEffect(() => {
    // Simulación de polling o WebSocket para resultados en vivo
    const fetchLive = async () => {
      try {
        const response = await fetch("/api/v1/matches/live");
        if (response.ok) {
          const json = await response.json();
          setMatches(json.data);
        }
      } catch (err) {
        console.error("Error fetching live matches for ticker", err);
        // Mock data if failed
        setMatches([
          { id: 1, home_team: { name: "MCI" }, away_team: { name: "ARS" }, score_home: 2, score_away: 1, minute: 67 },
          { id: 2, home_team: { name: "RMA" }, away_team: { name: "BAR" }, score_home: 0, score_away: 0, minute: 12 },
          { id: 3, home_team: { name: "LIV" }, away_team: { name: "CHE" }, score_home: 1, score_away: 1, minute: 89 },
        ]);
      }
    };

    fetchLive();
    const interval = setInterval(fetchLive, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-950 border-b border-slate-800 h-10 flex items-center overflow-hidden whitespace-nowrap">
      <div className="flex items-center gap-2 px-4 bg-red-600 h-full text-[10px] font-black uppercase text-white animate-pulse shrink-0">
        <div className="w-1.5 h-1.5 bg-white rounded-full" />
        LIVE
      </div>
      
      <div className="flex items-center gap-12 animate-marquee py-1">
        {matches.map((m) => (
          <div key={m.id} className="flex items-center gap-3 text-[11px] font-bold tracking-tight text-slate-400">
            <span className="text-slate-200">{m.home_team.name}</span>
            <span className="bg-slate-800 px-2 py-0.5 rounded text-white font-mono">
              {m.score_home} - {m.score_away}
            </span>
            <span className="text-slate-200">{m.away_team.name}</span>
            <span className="text-[#1D9E75] font-black">{m.minute}&apos;</span>
          </div>
        ))}
        {/* Duplicado para loop infinito del marquee (simple) */}
        {matches.map((m) => (
          <div key={`dup-${m.id}`} className="flex items-center gap-3 text-[11px] font-bold tracking-tight text-slate-400">
            <span className="text-slate-200">{m.home_team.name}</span>
            <span className="bg-slate-800 px-2 py-0.5 rounded text-white font-mono">
              {m.score_home} - {m.score_away}
            </span>
            <span className="text-slate-200">{m.away_team.name}</span>
            <span className="text-[#1D9E75] font-black">{m.minute}&apos;</span>
          </div>
        ))}
      </div>

      <style jsx>{`
        .animate-marquee {
          display: flex;
          animation: marquee 30s linear infinite;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
