import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Quote, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { Prediction } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface AINarrativeProps {
  prediction: Prediction | null;
}

export default function AINarrative({ prediction }: AINarrativeProps) {
  if (!prediction) return null;
  
  const narrative = prediction.narrative;
  const reasoning = prediction.ai_reasoning;

  // Caso 1: Requiere Upgrade (Elite)
  if (narrative?.upgrade_required) {
    return (
      <Card className="bg-slate-900/50 border-slate-800 overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1D9E75]/5 to-transparent pointer-events-none" />
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-black font-bebas text-[#1D9E75] uppercase tracking-tight flex items-center gap-2">
            <Sparkles size={20} className="text-slate-500" /> AI Strategic Narrative
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-[#1D9E75]">
            <Lock size={32} />
          </div>
          <div className="max-w-xs">
            <h3 className="text-white font-bold text-lg">Análisis de Elite bloqueado</h3>
            <p className="text-slate-400 text-sm mt-1">
              Las narrativas generadas por Llama 3.2 están disponibles exclusivamente para miembros Elite.
            </p>
          </div>
          <Button className="bg-[#1D9E75] hover:bg-[#158060] text-slate-950 font-black uppercase text-xs px-8">
            Mejorar a Elite
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Caso 2: Narrativa Estructurada disponible
  if (narrative && narrative.headline) {
    return (
      <Card className="bg-gradient-to-br from-[#1D9E75]/10 to-transparent border-[#1D9E75]/20 overflow-hidden relative group">
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-[#1D9E75]/5 rounded-full blur-[80px] pointer-events-none" />
        
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-black font-bebas text-[#1D9E75] uppercase tracking-tight flex items-center gap-2">
            <Sparkles size={20} className="animate-pulse" /> AI Strategic Narrative
          </CardTitle>
        </CardHeader>
        
        <CardContent className="relative z-10 space-y-6">
          {/* Headline & Summary */}
          <div className="flex gap-4">
            <Quote className="text-[#1D9E75]/30 shrink-0" size={40} />
            <div className="space-y-3">
              <h3 className="text-[#1D9E75] font-black text-lg leading-tight uppercase font-bebas">
                {narrative.headline}
              </h3>
              <p className="text-slate-200 text-sm leading-relaxed font-medium italic">
                {narrative.summary}
              </p>
            </div>
          </div>

          {/* Key Factors */}
          {narrative.key_factors && narrative.key_factors.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-[#1D9E75]/10">
              {narrative.key_factors.map((factor, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-slate-900/40 p-3 rounded-lg border border-slate-800/50">
                  <CheckCircle2 size={16} className="text-[#1D9E75] mt-0.5 shrink-0" />
                  <span className="text-xs text-slate-300 font-medium">{factor}</span>
                </div>
              ))}
            </div>
          )}

          {/* Risk Warning & Confidence */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1D9E75]/20">
            {narrative.risk_warning && (
              <div className="flex items-center gap-2 text-amber-500/80 bg-amber-500/5 px-3 py-1.5 rounded-full border border-amber-500/10">
                <AlertTriangle size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">{narrative.risk_warning}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#1D9E75] flex items-center justify-center text-slate-950 text-xs font-black">OZ</div>
              <div>
                <p className="text-white text-[10px] font-black uppercase tracking-widest">Ozmar Engine v4.5</p>
                <p className="text-[#1D9E75] text-[8px] font-black uppercase tracking-[0.2em]">
                  Confianza: {narrative.confidence_verbal || 'ALTA'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Caso 3: Fallback a razonamiento simple (si existe)
  if (reasoning) {
    return (
      <Card className="bg-slate-900/30 border-slate-800 overflow-hidden relative">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-black font-bebas text-slate-400 uppercase tracking-tight flex items-center gap-2">
            <Sparkles size={18} /> Engine Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-400 text-sm leading-relaxed italic">
            {reasoning}
          </p>
        </CardContent>
      </Card>
    );
  }

  return null;
}
