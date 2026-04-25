'use client';

import { useAuthStore } from '@/hooks/useAuth';
import BettingSlipTracker from '@/components/betting/BettingSlipTracker';
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  Wallet,
  ArrowUpRight,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import useSWR from 'swr';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';

const fetchROI = async (url: string) => {
  const response = await apiClient.get(url);
  return response.data.data;
};

export default function QuinielaTrackerPage() {
  const user = useAuthStore((state) => state.user);
  const { data: roiData } = useSWR('/betting/roi', fetchROI);

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto">
      {/* 🔴 Hero Header */}
      <header className="relative bg-slate-900 border border-white/5 p-10 rounded-[3rem] overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
               <div className="w-12 h-12 bg-[#1D9E75] rounded-2xl flex items-center justify-center text-slate-950">
                  <Target size={24} strokeWidth={3} />
               </div>
               <h1 className="text-5xl font-black font-bebas text-white uppercase tracking-tighter italic">
                 Mi <span className="text-[#1D9E75]">Quiniela</span> Tracker
               </h1>
            </div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] max-w-xl">
              Control total de tu rendimiento. Gestión de bankroll, análisis de ROI y auditoría real de tus predicciones personales.
            </p>
          </div>

          <div className="flex gap-4">
             <div className="bg-white/5 border border-white/10 p-4 rounded-2xl min-w-[140px]">
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">ROI TOTAL</p>
                <p className={`text-3xl font-black font-bebas ${ (roiData?.roi || 0) >= 0 ? 'text-emerald-500' : 'text-red-500' }`}>
                   { (roiData?.roi || 0) > 0 ? '+' : '' }{roiData?.roi || 0}%
                </p>
             </div>
             <div className="bg-white/5 border border-white/10 p-4 rounded-2xl min-w-[140px]">
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">ACCURACY</p>
                <p className="text-3xl font-black font-bebas text-white">
                   {roiData?.accuracy || 0}%
                </p>
             </div>
          </div>
        </div>

        {/* Abstract Background Design */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#1D9E75]/10 to-transparent pointer-events-none" />
        <div className="absolute bottom-[-50%] left-[-10%] w-80 h-80 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      </header>

      {/* 📊 Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         {[
           { label: 'Total Picks', value: roiData?.total_picks || 0, icon: BarChart3, color: 'text-blue-500' },
           { label: 'Aciertos', value: roiData?.won || 0, icon: Trophy, color: 'text-amber-500' },
           { label: 'Profit (Neto)', value: `${roiData?.total_pnl || 0}u`, icon: Wallet, color: 'text-emerald-500' },
           { label: 'Nivel Auditoría', value: 'Élite', icon: TrendingUp, color: 'text-purple-500' },
         ].map((stat, i) => (
           <div key={i} className="bg-slate-900/50 p-6 border border-white/5 rounded-[2rem] hover:bg-slate-900 transition-colors">
              <div className="flex justify-between items-start mb-4">
                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                 <stat.icon size={16} className={stat.color} />
              </div>
              <p className="text-3xl font-black font-bebas text-white tracking-tight">{stat.value}</p>
           </div>
         ))}
      </div>

      {/* 📝 Tracker Component */}
      <section className="pt-10">
         <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-3">
               <div className="w-1.5 h-8 bg-[#1D9E75] rounded-full" />
               Historial de Boletos
            </h2>
            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
               Filtrar por: <Badge variant="secondary" className="bg-white/5 text-white hover:bg-white/10 cursor-pointer">Último Mes</Badge>
            </div>
         </div>
         
         <BettingSlipTracker />
      </section>
    </div>
  );
}
