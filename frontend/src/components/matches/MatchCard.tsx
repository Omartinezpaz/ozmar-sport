"use client";

import { Match } from "@/lib/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Clock, Trophy, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBetBadge } from "@/components/ai/ValueBetBadge";

import { useQuinielaStore } from "@/store/useQuinielaStore";
import { toast } from "sonner";

interface MatchCardProps {
  match: Match;
  onClick?: () => void;
  compact?: boolean;
}

export function MatchCard({ match, onClick, compact = false }: MatchCardProps) {
  const isLive = match.status === "live" || match.status === "half_time";
  const isFinished = match.status === "finished";
  
  const homeScore = match.score_home ?? "-";
  const awayScore = match.score_away ?? "-";

  const { addItem } = useQuinielaStore();

  const handleAddToQuiniela = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!match.prediction) {
      toast.error("Este partido aún no tiene predicción de la IA.");
      return;
    }
    const pickMap: Record<string, '1' | 'X' | '2'> = {
      'HOME_WIN': '1',
      'AWAY_WIN': '2',
      'DRAW': 'X'
    };
    const pickValue = match.prediction.pick || 'DRAW';
    addItem(match, pickMap[pickValue] || 'X', match.prediction.confidence_score);
  };

  return (
    <Card 
      className={cn(
        "group cursor-pointer transition-all hover:border-primary/50 relative",
        "bg-card/50 backdrop-blur-sm",
        compact ? "p-3" : "p-0"
      )}
      onClick={onClick}
    >
      <CardContent className={cn("p-4 relative", compact && "p-0")}>
        {/* Quick Pick Badge (Floating) */}
        {!isFinished && match.prediction && (
          <div className="absolute -left-1 -top-1 z-10">
             <Badge className={cn(
               "h-7 w-7 rounded-lg flex items-center justify-center p-0 font-black text-lg shadow-lg border-2",
               match.prediction.pick === 'HOME_WIN' ? "bg-blue-600 border-blue-400" :
               match.prediction.pick === 'AWAY_WIN' ? "bg-amber-600 border-amber-400" :
               "bg-slate-600 border-slate-400"
             )}>
               {match.prediction.pick === 'HOME_WIN' ? '1' : 
                match.prediction.pick === 'AWAY_WIN' ? '2' : 'X'}
             </Badge>
          </div>
        )}

        {/* Header: Competition + Status */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 overflow-hidden ml-6">
            <Trophy className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
              {match.competition?.name || "Competición"}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {isLive ? (
              <Badge variant="destructive" className="animate-pulse gap-1 text-[10px] h-5 px-2">
                <span className="w-1 h-1 rounded-full bg-white" />
                {match.status === 'half_time' ? 'ET' : `${match.minute}'`}
              </Badge>
            ) : isFinished ? (
              <Badge variant="secondary" className="text-[10px] h-5 px-2">Finalizado</Badge>
            ) : (
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{format(new Date(match.scheduled_at), "HH:mm", { locale: es })}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Teams and Score */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-center gap-2 flex-1 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center p-2 relative">
               <span className="text-xs font-bold">{match.home_team.name.substring(0, 2).toUpperCase()}</span>
               {match.prediction?.confidence_score && match.prediction.confidence_score > 75 && match.prediction.pick === 'HOME_WIN' && (
                 <div className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-0.5 shadow-sm border border-black/20">
                   <Trophy className="w-2.5 h-2.5 text-white" />
                 </div>
               )}
            </div>
            <span className="text-xs font-bold text-center truncate w-full">{match.home_team.name}</span>
          </div>

          <div className="flex flex-col items-center gap-1 px-2">
            <div className="flex items-center gap-3">
              <span className={cn(
                "text-2xl font-black tabular-nums",
                isLive ? "text-primary" : "text-foreground"
              )}>
                {homeScore}
              </span>
              <span className="text-muted-foreground font-light text-xl">:</span>
              <span className={cn(
                "text-2xl font-black tabular-nums",
                isLive ? "text-primary" : "text-foreground"
              )}>
                {awayScore}
              </span>
            </div>
            
            {/* Quick Action: Add to Quiniela */}
            {!isFinished && (
              <div className="flex flex-col items-center gap-2 mt-2">
                <button 
                  onClick={handleAddToQuiniela}
                  className="text-[9px] font-black uppercase tracking-widest text-primary hover:text-white bg-primary/10 hover:bg-primary px-3 py-1.5 rounded-full transition-all flex items-center gap-1 border border-primary/20"
                >
                  + Agregar a Guía
                </button>
                <button 
                  className="text-[8px] font-bold uppercase text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                >
                  Ver Análisis <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-2 flex-1 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center p-2 relative">
               <span className="text-xs font-bold">{match.away_team.name.substring(0, 2).toUpperCase()}</span>
               {match.prediction?.confidence_score && match.prediction.confidence_score > 75 && match.prediction.pick === 'AWAY_WIN' && (
                 <div className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-0.5 shadow-sm border border-black/20">
                   <Trophy className="w-2.5 h-2.5 text-white" />
                 </div>
               )}
            </div>
            <span className="text-xs font-bold text-center truncate w-full">{match.away_team.name}</span>
          </div>
        </div>
      </CardContent>
      
      {/* Visual Footer (Accent line) */}
      <div className={cn(
        "h-1 w-full bg-transparent transition-colors group-hover:bg-primary/20",
        isLive && "bg-primary/10"
      )} />
    </Card>
  );
}
