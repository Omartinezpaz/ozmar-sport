'use client'

import React from 'react';
import { useProfileData } from '@/hooks/useProfileData'
import BankrollChart from '@/components/profile/BankrollChart'
import TierBadge from '@/components/profile/TierBadge'
import { 
    Download, 
    TrendingUp, 
    Target, 
    Wallet, 
    Activity,
    Award,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Shield
} from 'lucide-react'
import { apiClient } from '@/lib/api';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';

export default function ProfilePage() {
  const { profile, history, isLoading } = useProfileData()

  const handleExport = async () => {
    try {
        const response = await apiClient.get('/users/me/picks/export', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `ozmar_audit_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        console.error("Error exporting data", error);
    }
  }

  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-pulse flex flex-col items-center">
                <div className="h-12 w-12 bg-[#1D9E75]/20 rounded-full border-2 border-[#1D9E75]/40 border-t-[#1D9E75] animate-spin mb-4"></div>
                <p className="text-slate-400 font-medium font-barlow uppercase tracking-widest text-[10px]">Cargando auditoría ROI...</p>
            </div>
        </div>
    );
  }

  if (!profile) return <div className="p-8 text-rose-400 font-bold uppercase tracking-widest text-center">Error al cargar datos del perfil</div>

  const { metrics, display_name, email, created_at } = profile

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header Profile Card */}
      <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-8">
            <div className="h-24 w-24 bg-gradient-to-br from-[#1D9E75] to-emerald-600 rounded-3xl flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-[#1D9E75]/30 ring-4 ring-white/5">
              {display_name[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-5xl font-black text-white font-bebas uppercase tracking-tighter">{display_name}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{email}</p>
              <div className="flex items-center gap-4 mt-3">
                <TierBadge tier={metrics.current_tier} />
                <span className="text-[10px] text-slate-500 font-black flex items-center gap-1.5 uppercase tracking-[0.2em]">
                    <Calendar size={14} className="text-[#1D9E75]" /> Miembro desde {new Date(created_at).getFullYear()}
                </span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleExport}
            className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-xs font-black uppercase tracking-widest hover:bg-[#1D9E75] hover:text-slate-950 transition-all font-barlow group"
          >
            <Download size={20} className="text-[#1D9E75] group-hover:text-slate-950" /> Exportar Auditoría CSV
          </button>
        </div>
        <Award className="absolute -bottom-12 -right-12 text-[#1D9E75]/5 w-64 h-64 rotate-12" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Metrics & Charts */}
        <div className="lg:col-span-3 space-y-8">
           {/* Primary Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard 
                    icon={<Wallet className="text-[#1D9E75]" size={20} />} 
                    label="Profit Neto" 
                    value={`${metrics.total_pnl > 0 ? '+' : ''}${metrics.total_pnl}`} 
                    subValue="Unidades (u)"
                    trend={metrics.total_pnl >= 0} 
                />
                <MetricCard 
                    icon={<TrendingUp className="text-blue-400" size={20} />} 
                    label="ROI Acumulado" 
                    value={`${metrics.roi_percentage}%`} 
                    subValue="Retorno Inversión"
                    trend={metrics.roi_percentage >= 0} 
                />
                <MetricCard 
                    icon={<Target className="text-rose-500" size={20} />} 
                    label="Accuracy" 
                    value={`${metrics.accuracy_rate}%`} 
                    subValue={`${metrics.won_picks}/${metrics.total_picks} Ganados`}
                    trend={metrics.accuracy_rate >= 50} 
                />
                <MetricCard 
                    icon={<Activity className="text-amber-500" size={20} />} 
                    label="Cuota Media" 
                    value={metrics.avg_odds.toFixed(2)} 
                    subValue="Riesgo Promedio"
                />
            </div>

            {/* Chart Column */}
            <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-black text-white flex items-center gap-3 font-bebas uppercase tracking-wider">
                        <TrendingUp className="text-[#1D9E75]" size={24} /> Curva de Crecimiento
                    </h2>
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2">
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Auditoría Histórica</span>
                    </div>
                </div>
                <div className="h-[400px]">
                   <BankrollChart data={history} />
                </div>
            </div>
        </div>

        {/* Right Column: Insights & Ads */}
        <aside className="space-y-8">
            <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                <h2 className="text-xl font-black text-white flex items-center gap-2 font-bebas uppercase tracking-wider mb-6">
                    <Activity className="text-blue-400" size={20} /> Performance
                </h2>
                
                <div className="space-y-6">
                    <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Fortalezas</p>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] text-white font-black uppercase tracking-widest">Efectividad Kelly</span>
                                <span className="text-[#1D9E75] font-black text-xs">85%</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-[#1D9E75] w-[85%] shadow-[0_0_10px_#10b98180]"></div>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3">Status de Auditoría</p>
                        <p className="text-[11px] text-slate-400 leading-relaxed font-medium uppercase tracking-wider">
                            Tu accuracy de <span className="text-white font-bold">{metrics.accuracy_rate}%</span> te sitúa en el percentil <span className="text-[#1D9E75] font-black">Elite</span>.
                        </p>
                    </div>

                    <div className="pt-6 border-t border-white/5 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                           <Shield className="text-blue-500" size={14} />
                           <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Ozmar Engine v2.5 Verified</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 📢 Sidebar Ad Slot */}
            <RotatingAdBanner 
                slotName="dashboard_sidebar" 
                variant="sidebar" 
                intervalSeconds={18}
                className="rounded-[2.5rem] border border-white/5 overflow-hidden"
            />
        </aside>
      </div>

      {/* 📢 Bottom Ad Banner */}
      <RotatingAdBanner 
        slotName="dashboard_bottom" 
        variant="inline" 
        intervalSeconds={30}
        className="rounded-[2.5rem] overflow-hidden border border-white/5"
      />

    </div>
  )
}

function MetricCard({ icon, label, value, subValue, trend }: { icon: React.ReactNode, label: string, value: string, subValue: string, trend?: boolean }) {
  return (
    <div className="p-8 bg-slate-900/50 border border-white/5 rounded-[2.5rem] backdrop-blur-md relative group overflow-hidden transition-all hover:border-[#1D9E75]/30">
      <div className="flex items-start justify-between">
        <div className="p-4 bg-white/5 rounded-2xl group-hover:bg-[#1D9E75]/10 transition-colors duration-500">
            {icon}
        </div>
        {trend !== undefined && (
            <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${trend ? 'text-[#1D9E75]' : 'text-rose-500'}`}>
                {trend ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {trend ? 'UP' : 'DOWN'}
            </div>
        )}
      </div>
      <div className="mt-6">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-black text-white font-bebas uppercase tracking-tighter">{value}</h3>
            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{subValue}</span>
        </div>
      </div>
      <div className={`absolute bottom-0 left-0 h-1.5 bg-gradient-to-r w-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${trend === undefined ? 'from-slate-700 to-slate-500' : trend ? 'from-[#1D9E75] to-emerald-400' : 'from-rose-500 to-pink-500'}`}></div>
    </div>
  )
}

