"use client";

import { Match } from "@/lib/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Clock, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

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
  
  return (
    <Card 
      className={cn(
        "group cursor-pointer transition-all hover:border-primary/50 overflow-hidden",
        "bg-card/50 backdrop-blur-sm",
        compact ? "p-3" : "p-0"
      )}
      onClick={onClick}
    >
      <CardContent className={cn("p-4", compact && "p-0")}>
        {/* Header: Competition + Status */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <Trophy className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
              {match.competition?.name || "Competición"}
            </span>
          </div>
          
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
        
        {/* Teams and Score */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-center gap-2 flex-1 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center p-2">
               {/* Aquí iría match.home_team.logo_url */}
               <span className="text-xs font-bold">{match.home_team.name.substring(0, 2).toUpperCase()}</span>
            </div>
            <span className="text-xs font-bold text-center truncate w-full">{match.home_team.name}</span>
          </div>

          <div className="flex items-center gap-3 px-2">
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

          <div className="flex flex-col items-center gap-2 flex-1 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center p-2">
               <span className="text-xs font-bold">{match.away_team.name.substring(0, 2).toUpperCase()}</span>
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
