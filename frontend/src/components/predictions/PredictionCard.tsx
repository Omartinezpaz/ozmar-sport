"use client";

import { Prediction } from "@/lib/types";
import { Brain, TrendingUp, Shield, Lock } from "lucide-react";
import { cn, isPremiumUser } from "@/lib/utils";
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
  const isPremium = isPremiumUser(user);

  const { 
    id,
    match, 
    home_win_prob, 
    draw_prob, 
    away_win_prob, 
    confidence_score, 
    ai_reasoning,
    narrative,
    predicted_score_home,
    predicted_score_away
  } = prediction;
  
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'casual' | 'pro'>('casual');
  const { analysis, isLoading } = usePredictionAnalysis(isAnalysisOpen ? id : null);
  
  if (!match) return null;

  // Manejo de narrativa dual
  const narrativeData = typeof narrative === 'object' ? narrative : null;
  const casualView = narrativeData?.casual;
  const proView = narrativeData?.pro;

  const displayHeadline = viewMode === 'casual' 
    ? (casualView?.headline || "Recomendación Rápida")
    : (proView?.headline || "Análisis Técnico Pro");

  const displayNarrative = viewMode === 'casual'
    ? (casualView?.reasoning || ai_reasoning)
    : (proView?.summary || ai_reasoning);

  const confidenceColor = 
    confidence_score >= 80 ? "text-emerald-500" :
    confidence_score >= 60 ? "text-amber-500" : "text-sky-500";
  
  return (
    <Card className="overflow-hidden border-primary/20 bg-card/60 backdrop-blur-xl shadow-2xl transition-all hover:shadow-primary/5">
      <CardHeader className="p-0 border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent">
        <MatchCard match={match} compact />
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Selector de Persona */}
        <div className="flex p-1 bg-white/5 rounded-xl border border-white/5">
          <button
            onClick={() => setViewMode('casual')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              viewMode === 'casual' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Shield className="w-3 h-3" />
            Vista Rápida
          </button>
          <button
            onClick={() => setViewMode('pro')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              viewMode === 'pro' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <TrendingUp className="w-3 h-3" />
            Análisis Pro
          </button>
        </div>

        {/* Header de Análisis Adaptativo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/20 shadow-inner">
              <Brain className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight uppercase">
                {viewMode === 'casual' ? "Guía de Apuesta" : "Predicción Inteligente"}
              </h3>
              <p className="text-[10px] text-muted-foreground font-medium">
                {viewMode === 'casual' ? "Optimizado para tu jugada" : "Análisis Multimodelo v1.2"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className={cn("text-2xl font-black tabular-nums leading-none", confidenceColor)}>
              {confidence_score}%
            </div>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Nivel de Confianza</span>
          </div>
        </div>
        
        {/* Contenido según Persona */}
        {viewMode === 'casual' ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
             <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center gap-2 text-center">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Pick Sugerido</span>
                <div className="text-2xl font-black text-foreground tracking-tighter">
                  {casualView?.label || (prediction.pick === 'HOME_WIN' ? 'GANA LOCAL' : prediction.pick === 'AWAY_WIN' ? 'GANA VISITA' : 'EMPATE')}
                </div>
                <Badge variant="outline" className="bg-background/50 border-primary/30 text-[9px]">
                  Riesgo: {casualView?.risk || (confidence_score > 70 ? 'Bajo' : 'Medio')}
                </Badge>
             </div>
             
             <div className="bg-muted/30 rounded-2xl p-4 border border-white/5">
                <h4 className="text-[11px] font-black uppercase text-muted-foreground mb-2 flex items-center gap-2">
                  <Brain className="w-3 h-3 text-primary" />
                  ¿Por qué este pick?
                </h4>
                <p className="text-[13px] text-foreground/80 leading-relaxed italic font-medium">
                  &quot;{displayNarrative || "Nuestros modelos están procesando las últimas tendencias..."}&quot;
                </p>
             </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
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

            {/* Marcador y Calidad */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-1 group transition-colors hover:bg-white/10">
                <TrendingUp className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Marcador Probable</span>
                <div className="text-lg font-black">{predicted_score_home}-{predicted_score_away}</div>
              </div>
              
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-1">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Diferencia de Nivel</span>
                <div className="text-sm font-black">
                  {Math.abs(match.home_team.elo_rating - (match.away_team?.elo_rating || 1500)).toFixed(0)} pts
                </div>
              </div>
            </div>

            {/* Análisis Narrativo Pro */}
            <div className="bg-muted/30 rounded-2xl p-4 border border-white/5">
              <p className="text-[13px] text-foreground/80 leading-relaxed italic font-medium">
                &quot;{displayNarrative || "Analizando variables de última hora..."}&quot;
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
        )}
        
        {!(showAnalysis || isPremium) && (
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
        teams={{ 
          home: match.home_team.name, 
          away: match.away_team.name 
        }}
      />
    </Card>
  );
}
