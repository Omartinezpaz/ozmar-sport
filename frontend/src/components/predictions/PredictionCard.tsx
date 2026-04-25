"use client";

import { Prediction } from "@/types/predictions";
import { Brain, TrendingUp, Shield, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { MatchCard } from "@/components/matches/MatchCard";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { AnalysisModal } from "./AnalysisModal";
import { usePredictionAnalysis } from "@/hooks/usePredictionAnalysis";
import { useAuthStore } from "@/store/useAuthStore";

interface PredictionCardProps {
  prediction: Prediction;
  showAnalysis?: boolean;
}

export function PredictionCard({ prediction, showAnalysis = true }: PredictionCardProps) {
  const { user } = useAuthStore();
  const userPlan = user?.current_plan;
  const isPremium = userPlan === 'pro' || userPlan === 'elite' || userPlan === 'premium' || user?.role === 'admin';

  const { 
    id,
    match, 
    home_win_prob, 
    draw_prob, 
    away_win_prob, 
    confidence_score, 
    ai_reasoning,
    predicted_score_home,
    predicted_score_away
  } = prediction;
  
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const { data: analysis, isLoading } = usePredictionAnalysis(isAnalysisOpen ? id : null);
  
  if (!match) return null;

  const probs = [
    { label: "Local", value: home_win_prob * 100, team: match.home_team.name, color: "bg-blue-500" },
    { label: "Empate", value: draw_prob * 100, team: "X", color: "bg-slate-400" },
    { label: "Visitante", value: away_win_prob * 100, team: match.away_team.name, color: "bg-amber-500" },
  ];
  
  // Determinar ganador proyectado
  const maxProb = Math.max(home_win_prob, draw_prob, away_win_prob);
  const projectedType = 
    maxProb === home_win_prob ? "local" :
    maxProb === away_win_prob ? "visitante" : "empate";

  const confidenceColor = 
    confidence_score >= 80 ? "text-emerald-500" :
    confidence_score >= 60 ? "text-amber-500" : "text-sky-500";
  
  return (
    <Card className="overflow-hidden border-primary/20 bg-card/60 backdrop-blur-xl shadow-2xl transition-all hover:shadow-primary/5">
      <CardHeader className="p-0 border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent">
        <MatchCard match={match} compact />
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Header de Análisis */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/20 shadow-inner">
              <Brain className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight uppercase">Predicción Ensemble</h3>
              <p className="text-[10px] text-muted-foreground font-medium">Model: Dixon-Coles + XGBoost v1.2</p>
            </div>
          </div>
          <div className="text-right">
            <div className={cn("text-2xl font-black tabular-nums leading-none", confidenceColor)}>
              {confidence_score}%
            </div>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Confianza IA</span>
          </div>
        </div>
        
        {/* Barra de Probabilidades Unificada */}
        <div className="space-y-3">
          <div className="flex w-full h-3 rounded-full overflow-hidden bg-muted/30 shadow-inner">
            <div 
              style={{ width: `${home_win_prob * 100}%` }} 
              className="bg-blue-600 transition-all duration-1000 ease-out border-r border-white/10" 
            />
            <div 
              style={{ width: `${draw_prob * 100}%` }} 
              className="bg-slate-500 transition-all duration-1000 ease-out border-r border-white/10" 
            />
            <div 
              style={{ width: `${away_win_prob * 100}%` }} 
              className="bg-amber-500 transition-all duration-1000 ease-out" 
            />
          </div>
          <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter px-1">
            <div className="text-blue-400">Local {Math.round(home_win_prob * 100)}%</div>
            <div className="text-slate-400">X {Math.round(draw_prob * 100)}%</div>
            <div className="text-amber-400">Visitante {Math.round(away_win_prob * 100)}%</div>
          </div>
        </div>

        {/* Marcador y ELO */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-1 group transition-colors hover:bg-white/10">
            <TrendingUp className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Pick Score</span>
            <div className="text-lg font-black">{predicted_score_home}-{predicted_score_away}</div>
          </div>
          
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-1">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Power Gap</span>
            <div className="text-sm font-black">
              {Math.abs(match.home_team.elo_rating - match.away_team.elo_rating).toFixed(0)} pts
            </div>
          </div>
        </div>
        
        {/* Análisis Narrativo */}
        {showAnalysis || isPremium ? (
          <div className="pt-5 border-t border-white/5">
            <div className="bg-muted/30 rounded-2xl p-4 border border-white/5">
              <p className="text-[13px] text-foreground/80 leading-relaxed italic font-medium">
                &quot;{ai_reasoning || "Analizando variables de última hora: alineaciones confirmadas y condiciones climáticas..."}&quot;
              </p>
              <Button 
                onClick={() => setIsAnalysisOpen(true)}
                variant="ghost" 
                size="sm" 
                className="w-full mt-4 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/10 text-[11px] font-black uppercase tracking-widest text-primary"
              >
                <TrendingUp className="w-3 h-3 mr-2" />
                Explorar Análisis Profundo
              </Button>
            </div>
          </div>
        ) : (
          <div className="pt-4 border-t border-white/5 flex flex-col items-center gap-3">
            <div className="text-xs text-muted-foreground font-medium text-center px-4">
              El análisis táctico avanzado está reservado para usuarios PRO.
            </div>
            <Button size="sm" variant="outline" className="rounded-full bg-primary/10 border-primary/20 hover:bg-primary/20 text-[11px] font-bold h-8 transition-all">
              <Lock className="w-3 h-3 mr-2" />
              DESBLOQUEAR AHORA
            </Button>
          </div>
        )}
      </CardContent>

      <AnalysisModal 
        predictionId={id}
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        analysis={analysis}
        isLoading={isLoading}
        userPlan={userPlan}
        teams={{ 
          home: match.home_team.name, 
          away: match.away_team.name 
        }}
      />
    </Card>
  );
}
