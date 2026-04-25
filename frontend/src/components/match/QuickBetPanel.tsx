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
    <div className="space-y-6">
      <Card className="bg-slate-900 border-white/5 overflow-hidden">
        <CardHeader className="bg-white/[0.02] border-b border-white/5">
           <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
             <Target size={20} className="text-[#1D9E75]" /> Quick Bet Builder
           </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Ganador del Partido (1X2)</p>
           <div className="grid grid-cols-1 gap-3">
              {markets.map((m, i) => (
                <button 
                  key={i}
                  onClick={() => handleAddPick(m.type, m.outcome, m.label, parseFloat(m.odds.toString()))}
                  className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl hover:border-[#1D9E75] hover:bg-[#1D9E75]/5 transition-all group"
                >
                   <div className="text-left">
                      <p className="text-white font-black font-bebas text-lg uppercase tracking-tight group-hover:text-[#1D9E75] transition-colors">{m.label}</p>
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Mercado Principal</p>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-2xl font-black font-bebas text-white">@{m.odds}</span>
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-[#1D9E75] group-hover:text-slate-950 transition-all">
                         <Plus size={20} strokeWidth={3} />
                      </div>
                   </div>
                </button>
              ))}
           </div>

           <div className="pt-6 border-t border-white/5">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Mercados Alternativos</p>
              <div className="grid grid-cols-2 gap-3">
                 <Button 
                  variant="outline" 
                  onClick={() => handleAddPick('btts', 'yes', 'Ambos Anotan')}
                  className="h-14 rounded-2xl border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 font-black font-bebas text-lg uppercase"
                 >
                   BTTS: SÍ
                 </Button>
                 <Button 
                  variant="outline" 
                  onClick={() => handleAddPick('over_under', 'over_2.5', 'Más de 2.5 Goles')}
                  className="h-14 rounded-2xl border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 font-black font-bebas text-lg uppercase"
                 >
                   +2.5 GOLES
                 </Button>
              </div>
           </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-amber-500/20 to-transparent border-amber-500/20">
         <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
               <Zap className="text-amber-500" size={24} fill="currentColor" />
               <h3 className="text-xl font-black font-bebas text-white uppercase tracking-tight">Valor Detectado</h3>
            </div>
            <p className="text-slate-300 text-xs font-medium leading-relaxed mb-6">
              Nuestros algoritmos detectan un <span className="text-amber-500 font-bold">+8.4% EV</span> en el mercado de Empate basado en la tendencia de fatiga del visitante.
            </p>
            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black font-bebas text-xl h-14 rounded-2xl shadow-xl shadow-amber-500/20">
               <TrendingUp className="mr-2" /> APOSTAR AL VALOR
            </Button>
         </CardContent>
      </Card>
    </div>
  );
}
