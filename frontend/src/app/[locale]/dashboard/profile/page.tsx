'use client';

import React from 'react';
import { useProfileData } from '@/hooks/useProfileData';
import BankrollChart from '@/components/profile/BankrollChart';
import TierBadge from '@/components/profile/TierBadge';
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
    Shield,
    Zap,
    ShieldCheck,
    Sparkles,
    TrendingDown
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';
import { useT } from '@/hooks/useTranslations';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import AuditLogTable from '@/components/profile/AuditLogTable';
import Mounted from '@/components/Mounted';

export default function ProfilePage() {
  const t = useT('dashboard');
  const { profile, history, isLoading } = useProfileData();

  const handleExport = async () => {
    try {
        const response = await apiClient.get('/users/me/picks/export', { responseType: 'blob' });
        const url = globalThis.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `ozmar_audit_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        console.error("Error exporting data", error);
    }
  };

  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <div className="flex flex-col items-center gap-10">
                <div className="relative">
                   <div className="h-24 w-24 bg-primary/10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                   <Activity className="absolute inset-0 m-auto text-primary animate-pulse" size={32} />
                </div>
                <p className="text-slate-400 font-black uppercase tracking-[0.6em] text-[10px] animate-pulse">{t('profile.syncing')}</p>
            </div>
        </div>
    );
  }

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
       <div className="text-rose-500 font-display font-black text-6xl uppercase tracking-widest text-center border-4 border-rose-500 p-20 rounded-[4rem]">
          {t('profile.error')}
       </div>
    </div>
  );

  const { metrics, display_name, email, created_at } = profile;

  return (
    <div className="min-h-screen bg-white pb-32 pt-32">
      {/* Background Zen Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 opacity-40" />
        <div className="absolute top-0 right-0 w-[1200px] h-[1200px] bg-primary/[0.02] rounded-full blur-[180px]" />
      </div>

      <Mounted>
        <div className="container max-w-[1400px] mx-auto px-6 relative z-10 space-y-24 lg:space-y-32">
          
          {/* 🚀 Elite Monumental Header */}
          <section>
            <div className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-20 relative overflow-hidden group shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000">
              <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:rotate-12 transition-transform duration-1000">
                 <Shield size={400} className="text-primary" />
              </div>
              
              <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-16">
                <div className="flex flex-col md:flex-row items-center gap-12 text-center md:text-left">
                  <div className="h-40 w-40 bg-slate-900 rounded-[3rem] flex items-center justify-center text-7xl font-display font-black text-primary shadow-2xl shadow-slate-200 relative overflow-hidden group-hover:scale-105 transition-transform duration-700 ring-8 ring-slate-50">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50" />
                    <span className="relative z-10">{display_name[0].toUpperCase()}</span>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                       <h1 className="text-7xl lg:text-8xl font-display font-black text-slate-900 uppercase tracking-tighter leading-none">{display_name}</h1>
                       <div className="scale-125">
                         <TierBadge tier={metrics.current_tier} />
                       </div>
                    </div>
                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-8">
                       <p className="text-primary font-black uppercase tracking-[0.4em] text-[11px] bg-primary/5 px-6 py-2 rounded-full border border-primary/10 shadow-sm">{email}</p>
                       <div className="flex items-center gap-3 text-[11px] text-slate-400 font-black uppercase tracking-[0.4em]">
                          <Calendar size={16} className="text-primary" /> {t('profile.analyst_since', { year: new Date(created_at).getFullYear() })}
                       </div>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={handleExport}
                  className="w-full lg:w-auto flex items-center justify-center gap-6 px-12 py-8 bg-slate-900 text-white rounded-[2rem] font-display font-black text-2xl tracking-[0.2em] hover:bg-primary transition-all shadow-2xl shadow-slate-200 group/btn active:scale-95"
                >
                  <Download size={28} className="group-hover/btn:translate-y-1 transition-transform" /> {t('profile.export_audit')}
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
            
            {/* 📊 Left Column: High-Performance Data Node */}
            <div className="lg:col-span-8 space-y-24 lg:space-y-32">
                
                {/* Primary Metrics System */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <EliteMetricNode 
                        icon={<Wallet className="text-primary" size={32} />} 
                        label={t('profile.profit_label')} 
                        value={`${metrics.total_pnl > 0 ? '+' : ''}${metrics.total_pnl}`} 
                        subValue={t('profile.profit_sub')}
                        trend={metrics.total_pnl >= 0} 
                        t={t}
                    />
                    <EliteMetricNode 
                        icon={<TrendingUp className="text-primary" size={32} />} 
                        label={t('profile.roi_label')} 
                        value={`${metrics.roi_percentage}%`} 
                        subValue={t('profile.roi_sub')}
                        trend={metrics.roi_percentage >= 0} 
                        t={t}
                    />
                    <EliteMetricNode 
                        icon={<Target className="text-primary" size={32} />} 
                        label={t('profile.accuracy_label')} 
                        value={`${metrics.accuracy_rate}%`} 
                        subValue={t('profile.accuracy_sub', { won: metrics.won_picks, total: metrics.total_picks })}
                        trend={metrics.accuracy_rate >= 50} 
                        t={t}
                    />
                    <EliteMetricNode 
                        icon={<Activity className="text-primary" size={32} />} 
                        label={t('profile.odds_label')} 
                        value={metrics.avg_odds.toFixed(2)} 
                        subValue={t('profile.odds_sub')}
                        t={t}
                    />
                </div>

                {/* Growth Analysis Canvas */}
                <div className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-20 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 relative overflow-hidden group">
                    <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-10 pb-12 border-b border-slate-100 relative z-10">
                        <div className="space-y-3 text-center md:text-left">
                           <h2 className="text-5xl font-display font-black text-slate-900 flex items-center gap-6 uppercase tracking-tight">
                              <div className="w-2.5 h-12 bg-primary rounded-full shadow-[0_0_20px_rgba(29,158,117,0.4)]" />
                              {t('profile.growth_title')}
                           </h2>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] pl-10">{t('profile.growth_subtitle')}</p>
                        </div>
                        <div className="flex items-center gap-5 bg-slate-900 text-white border border-slate-800 rounded-2xl px-8 py-4 shadow-xl">
                            <Sparkles size={18} className="text-primary animate-pulse" />
                            <span className="text-[11px] font-black uppercase tracking-widest">{t('profile.alpha_feed')}</span>
                        </div>
                    </div>
                    <div className="relative z-10">
                       <BankrollChart data={history} />
                    </div>
                    <div className="absolute bottom-0 right-0 p-12 opacity-[0.01] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                       <TrendingUp size={300} className="text-primary" />
                    </div>
                </div>

                {/* 🛡️ Auditoría Node */}
                <AuditLogTable />
            </div>

            {/* 🛰️ Right Column: Operations & Intelligence */}
            <aside className="lg:col-span-4 space-y-16 lg:space-y-24">
                <div className="bg-white border border-slate-200 rounded-[4rem] p-12 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                    <h2 className="text-4xl font-display font-black text-slate-900 flex items-center gap-5 uppercase tracking-tight mb-12">
                        <Activity className="text-primary" size={28} /> {t('profile.performance')}
                    </h2>
                    
                    <div className="space-y-12">
                        <div className="p-10 bg-slate-50 rounded-[2.5rem] border border-slate-100 group/stat shadow-inner">
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mb-8">{t('profile.strength_label')}</p>
                            <div className="space-y-8">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-display font-black text-slate-900 uppercase tracking-[0.2em]">{t('profile.kelly_ratio')}</span>
                                    <span className="text-primary font-display font-black text-4xl">85.4%</span>
                                </div>
                                <div className="h-3 w-full bg-white border border-slate-100 rounded-full overflow-hidden shadow-inner p-0.5">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: "85.4%" }}
                                      transition={{ duration: 2, ease: "circOut" }}
                                      className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(29,158,117,0.4)]" 
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-10 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl shadow-slate-200 relative overflow-hidden group/alert">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 -translate-y-16 translate-x-16 rounded-full blur-3xl" />
                            <div className="flex items-center gap-4 mb-6">
                               <Sparkles size={18} className="text-primary" />
                               <p className="text-primary text-[10px] font-black uppercase tracking-[0.5em]">{t('profile.ia_cert')}</p>
                            </div>
                            <p className="text-2xl font-medium leading-relaxed uppercase tracking-wider text-slate-300 font-display">
                               {t.rich('profile.accuracy_message', {
                                   accuracy: metrics.accuracy_rate,
                                   white: (chunks) => <span className="text-white font-black">{chunks}</span>,
                                   accent: (chunks) => <span className="text-primary font-black underline decoration-primary/30 decoration-8 underline-offset-[12px]">{chunks}</span>
                               })}
                            </p>
                        </div>

                        <div className="pt-8 border-t border-slate-100 flex items-center justify-center">
                            <div className="flex items-center gap-5 px-8 py-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm">
                               <ShieldCheck className="text-primary" size={24} />
                               <span className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">{t('profile.core_version')}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 📢 Elite Sponsored Section */}
                <div className="bg-white rounded-[4rem] border border-slate-200 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700">
                    <RotatingAdBanner 
                        slotName="dashboard_sidebar" 
                        variant="sidebar" 
                        intervalSeconds={18}
                        className="w-full"
                    />
                </div>
            </aside>
          </div>

          {/* 🏁 Bottom Operational Footer */}
          <section className="pb-24">
            <div className="bg-slate-950 border border-slate-800 rounded-[4rem] p-12 lg:p-24 relative overflow-hidden group shadow-2xl shadow-slate-200">
               <div className="absolute inset-0 bg-primary/[0.03] pointer-events-none" />
               <div className="flex flex-col items-center gap-12 relative z-10">
                  <div className="flex items-center gap-6">
                     <div className="h-[1px] w-24 bg-primary/20" />
                     <p className="text-[10px] font-black text-primary uppercase tracking-[0.8em]">{t('profile.ad_system')}</p>
                     <div className="h-[1px] w-24 bg-primary/20" />
                  </div>
                  <RotatingAdBanner 
                    slotName="dashboard_bottom" 
                    variant="inline" 
                    intervalSeconds={30}
                    className="w-full max-w-5xl"
                  />
               </div>
            </div>
          </section>
        </div>
      </Mounted>
    </div>
  );
}

function EliteMetricNode({ icon, label, value, subValue, trend, t }: Readonly<{ icon: React.ReactNode, label: string, value: string, subValue: string, trend?: boolean, t: any }>) {
  return (
    <div className="p-12 bg-white border border-slate-200 rounded-[3rem] relative group overflow-hidden transition-all duration-700 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5">
      <div className="flex items-start justify-between mb-12">
        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-700 flex items-center justify-center shadow-sm">
            {icon}
        </div>
        {trend !== undefined && (
            <div className={cn(
               "flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-xl border shadow-sm",
               trend ? 'text-primary bg-primary/5 border-primary/20' : 'text-rose-500 bg-rose-50 border-rose-100'
            )}>
                {trend ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {trend ? t('profile.alpha_up') : t('profile.node_down')}
            </div>
        )}
      </div>
      <div className="space-y-4">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">{label}</p>
        <div className="flex items-end gap-5">
            <h3 className="text-6xl font-display font-black text-slate-900 uppercase tracking-tighter leading-none group-hover:text-primary transition-colors duration-700">{value}</h3>
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">{subValue}</span>
        </div>
      </div>
      <div className={cn(
        "absolute bottom-0 left-0 h-2 w-full opacity-0 group-hover:opacity-100 transition-all duration-1000",
        trend === true ? "bg-primary" : trend === false ? "bg-rose-500" : "bg-slate-400 shadow-[0_0_20px_rgba(29,158,117,0.4)]"
      )} />
    </div>
  );
}
