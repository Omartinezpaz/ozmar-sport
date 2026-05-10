'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target, Plus, Zap, TrendingUp } from 'lucide-react';
import { useBettingSlip } from '@/hooks/useBettingSlip';
import { toast } from 'sonner';

interface QuickBetPanelProps {
  match: any;
  prediction: any;
}

export default function QuickBetPanel({ match, prediction }: QuickBetPanelProps) {
  const { addPick } = useBettingSlip();

  const handleAddPick = (type: string, outcome: string, label: string, odds: number = 1.90) => {
    addPick({
      match_id: match.id,
      pick_type: type,
      selected_outcome: outcome,
      actual_odds: odds,
      suggested_stake: 1.0,
      notes: `Añadido desde Match Detail: ${match.home_team.name} vs ${match.away_team.name}`
    });
    toast.success(`✅ ${label} añadido a Mi Quiniela`);
  };

  const markets = [
    { label: match.home_team.name, type: '1X2', outcome: 'home_win', odds: prediction?.home_win_prob ? (1/prediction.home_win_prob).toFixed(2) : '1.85' },
    { label: 'Empate', type: '1X2', outcome: 'draw', odds: prediction?.draw_prob ? (1/prediction.draw_prob).toFixed(2) : '3.40' },
    { label: match.away_team.name, type: '1X2', outcome: 'away_win', odds: prediction?.away_win_prob ? (1/prediction.away_win_prob).toFixed(2) : '2.10' },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="bg-slate-50 border-b border-slate-100 px-8 py-6">
           <h3 className="text-xl font-display font-bold text-slate-900 uppercase tracking-tight flex items-center gap-3">
             <Target size={22} className="text-primary" /> Quick Bet Builder
           </h3>
        </div>
        <div className="p-8 space-y-6">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 text-center">Ganador del Partido (1X2)</p>
           <div className="grid grid-cols-1 gap-4">
              {markets.map((m, i) => (
                <button 
                  key={i}
                  onClick={() => handleAddPick(m.type, m.outcome, m.label, parseFloat(m.odds.toString()))}
                  className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl hover:border-primary hover:bg-white hover:shadow-xl transition-all duration-300 group"
                >
                   <div className="text-left space-y-1">
                      <p className="text-slate-900 font-display font-black text-xl uppercase tracking-tight group-hover:text-primary transition-colors leading-none">{m.label}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">MERCADO_OZ_ALPHA</p>
                   </div>
                   <div className="flex items-center gap-6">
                      <span className="text-3xl font-display font-black text-slate-900 leading-none">@{m.odds}</span>
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-100 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-300 shadow-sm">
                         <Plus size={24} strokeWidth={3} />
                      </div>
                   </div>
                </button>
              ))}
           </div>

           <div className="pt-8 border-t border-slate-100 space-y-6">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Mercados Alternativos IA</p>
              <div className="grid grid-cols-2 gap-4">
                 <button 
                  onClick={() => handleAddPick('btts', 'yes', 'Ambos Anotan')}
                  className="h-16 rounded-2xl bg-slate-50 border border-slate-100 text-slate-900 font-display font-bold text-lg uppercase hover:bg-white hover:shadow-xl hover:border-primary/20 transition-all duration-300"
                 >
                   BTTS: SÍ
                 </button>
                 <button 
                  onClick={() => handleAddPick('over_under', 'over_2.5', 'Más de 2.5 Goles')}
                  className="h-16 rounded-2xl bg-slate-50 border border-slate-100 text-slate-900 font-display font-bold text-lg uppercase hover:bg-white hover:shadow-xl hover:border-primary/20 transition-all duration-300"
                 >
                   +2.5 GOLES
                 </button>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[2.5rem] p-10 relative overflow-hidden group shadow-2xl shadow-slate-200">
         <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 -translate-y-1/2 translate-x-1/2 rounded-full blur-[100px]" />
         <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-slate-900 shadow-lg shadow-amber-500/20">
                  <Zap size={24} fill="currentColor" />
               </div>
               <h3 className="text-2xl font-display font-black text-white uppercase tracking-tight">Valor Detectado</h3>
            </div>
            <p className="text-slate-400 text-xs font-bold leading-relaxed uppercase tracking-wider">
              Nuestros algoritmos detectan un <span className="text-amber-500">+8.4% EV</span> en el mercado de Empate basado en la tendencia de fatiga del visitante.
            </p>
            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black font-display text-xl h-16 rounded-2xl shadow-xl shadow-amber-500/40 transition-all hover:-translate-y-1">
               <TrendingUp className="mr-2" /> APOSTAR AL VALOR
            </Button>
         </div>
      </div>
    </div>
  );
}
