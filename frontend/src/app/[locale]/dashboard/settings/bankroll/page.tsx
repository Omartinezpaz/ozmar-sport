'use client';

import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Shield, 
  Zap, 
  Save, 
  RefreshCcw,
  AlertTriangle,
  Info,
  ChevronRight,
  Target,
  Activity,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Lock
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import Mounted from '@/components/Mounted';
import { useTranslations } from 'next-intl';

export default function BankrollSettingsPage() {
  const t = useTranslations('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    total_bankroll: 100,
    k_strategy: 'moderate_50',
    max_stake_pct: 5.0,
    min_stake_units: 1.0
  });

  const fetchSettings = React.useCallback(async () => {
    try {
      const response = await apiClient.get('/bankroll/settings');
      if (response.data.success) {
        setSettings(response.data.data);
      }
    } catch (error) {
      toast.error(t('bankroll.error_load'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await apiClient.patch('/bankroll/settings', settings);
      if (response.data.success) {
        toast.success(t('bankroll.success_update'));
      }
    } catch (error) {
      toast.error(t('bankroll.error_save'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <div className="flex flex-col items-center gap-10">
                <div className="relative">
                   <div className="h-24 w-24 bg-primary/10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                   <Activity className="absolute inset-0 m-auto text-primary animate-pulse" size={32} />
                </div>
                <p className="text-slate-400 font-black uppercase tracking-[0.6em] text-[10px] animate-pulse">{t('bankroll.syncing')}</p>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-32 pt-32">
      {/* Background Zen Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 opacity-40" />
        <div className="absolute top-0 right-0 w-[1200px] h-[1200px] bg-primary/[0.02] rounded-full blur-[180px]" />
      </div>

      <Mounted>
        <div className="container max-w-[1400px] mx-auto px-6 relative z-10 space-y-24 lg:space-y-32">
          
          {/* 🚀 Monumental Zen Header */}
          <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-16 pb-20 border-b border-slate-100 relative group">
            <div className="space-y-10 max-w-5xl relative z-10">
              <div className="flex items-center gap-12">
                 <div className="flex items-center gap-4 px-6 py-2.5 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.6)]" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">{t('bankroll.badge')}</span>
                 </div>
                 <div className="h-px w-24 bg-slate-100" />
                 <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{t('bankroll.node')}</p>
              </div>
              
              <h1 className="text-h1 text-slate-900 leading-[0.85] tracking-tighter uppercase">
                {t('bankroll.header_title')} <br />
                <span className="text-primary italic">{t('bankroll.header_accent')}</span>
              </h1>
              
              <p className="text-slate-400 font-medium text-xl lg:text-3xl leading-relaxed max-w-4xl uppercase">
                {t.rich('bankroll.header_description', {
                  accent: (chunks) => <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
                })}
              </p>
            </div>

            <button 
              onClick={handleSave}
              disabled={saving}
              className="w-full xl:w-auto h-32 px-20 bg-slate-900 text-white rounded-[2.5rem] flex items-center justify-center gap-10 font-display font-black text-3xl tracking-[0.2em] hover:bg-primary transition-all shadow-2xl shadow-slate-200 active:scale-95 disabled:opacity-50 group/btn"
            >
              {saving ? <RefreshCcw className="animate-spin w-10 h-10" /> : <Save className="w-10 h-10 group-hover/btn:scale-110 transition-transform duration-500" />}
              {saving ? t('bankroll.saving') : t('bankroll.save_button')}
            </button>

            <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none group-hover:rotate-12 transition-transform duration-1000">
               <Wallet size={350} className="text-primary" />
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            
            {/* 🛠️ Staking Parameters Node */}
            <div className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-20 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 space-y-16 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-2 h-full bg-slate-900" />
               <div className="space-y-6">
                  <h3 className="text-4xl font-display font-black text-slate-900 flex items-center gap-8 uppercase tracking-tight leading-none">
                     <ShieldCheck className="text-primary" size={32} /> {t('bankroll.base_config_title')}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] pl-16">{t('bankroll.base_config_subtitle')}</p>
               </div>
              
              <div className="space-y-16">
                {/* Total Bankroll Input */}
                <div className="space-y-8">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] pl-4 flex items-center gap-4">
                     <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(29,158,117,0.4)]" /> {t('bankroll.total_label')}
                  </label>
                  <div className="relative group/input">
                    <div className="absolute inset-y-0 left-10 flex items-center text-slate-300">
                       <Wallet size={24} />
                    </div>
                    <input 
                      type="number" 
                      value={settings.total_bankroll}
                      onChange={(e) => setSettings({...settings, total_bankroll: parseFloat(e.target.value)})}
                      className="w-full h-28 bg-slate-50 border border-slate-100 rounded-[2rem] px-24 text-5xl font-display font-black text-slate-900 focus:outline-none focus:border-primary focus:bg-white transition-all shadow-inner group-hover/input:border-slate-300"
                    />
                    <div className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-300 font-display font-black text-2xl uppercase tracking-widest">{t('bankroll.units')}</div>
                  </div>
                </div>

                {/* Max Stake Range */}
                <div className="space-y-10 pt-8 border-t border-slate-50">
                  <div className="flex justify-between items-end px-4">
                    <div className="space-y-4">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
                          <div className="w-2 h-2 bg-primary rounded-full" /> {t('bankroll.max_stake_label')}
                       </label>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('bankroll.max_stake_desc')}</p>
                    </div>
                    <span className="text-primary font-display font-black text-6xl italic tracking-tighter shadow-primary/10 drop-shadow-xl">{settings.max_stake_pct}%</span>
                  </div>
                  <div className="px-4">
                    <input 
                      type="range" 
                      min="1" max="10" step="0.5"
                      value={settings.max_stake_pct}
                      onChange={(e) => setSettings({...settings, max_stake_pct: parseFloat(e.target.value)})}
                      className="w-full accent-slate-900 h-3 bg-slate-100 rounded-full cursor-pointer hover:accent-primary transition-all shadow-inner"
                    />
                    <div className="flex justify-between mt-6 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                       <div className="flex flex-col items-start gap-1">
                          <span>{t('bankroll.safe_protocol')}</span>
                          <div className="w-10 h-1 bg-slate-100 rounded-full" />
                       </div>
                       <div className="flex flex-col items-end gap-1">
                          <span>{t('bankroll.max_risk_limit')}</span>
                          <div className="w-10 h-1 bg-rose-200 rounded-full" />
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ⚡ Algorithm Strategy Node */}
            <div className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-20 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 space-y-16 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
               <div className="space-y-6">
                  <h3 className="text-4xl font-display font-black text-slate-900 flex items-center gap-8 uppercase tracking-tight leading-none">
                     <Zap className="text-primary" size={32} /> {t('bankroll.model_title')}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] pl-16">{t('bankroll.model_subtitle')}</p>
               </div>
              
              <div className="grid grid-cols-1 gap-10">
                {[
                  { id: 'conservative_25', label: t('bankroll.strategies.conservative.label'), pct: '25% KELLY', desc: t('bankroll.strategies.conservative.desc'), color: 'text-blue-500', icon: Shield },
                  { id: 'moderate_50', label: t('bankroll.strategies.moderate.label'), pct: '50% KELLY', desc: t('bankroll.strategies.moderate.desc'), color: 'text-primary', icon: Zap },
                  { id: 'aggressive_75', label: t('bankroll.strategies.aggressive.label'), pct: '75% KELLY', desc: t('bankroll.strategies.aggressive.desc'), color: 'text-rose-500', icon: TrendingUp }
                ].map((strategy) => (
                  <button
                    key={strategy.id}
                    onClick={() => setSettings({...settings, k_strategy: strategy.id})}
                    className={cn(
                      "text-left p-12 rounded-[2.5rem] border transition-all duration-700 group/item relative overflow-hidden active:scale-95",
                      settings.k_strategy === strategy.id 
                        ? "bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-300 scale-[1.02]" 
                        : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-300 hover:bg-white"
                    )}
                  >
                    <div className="flex justify-between items-start mb-8 relative z-10">
                      <div className="flex items-center gap-6">
                         <div className={cn(
                           "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-700 shadow-sm",
                           settings.k_strategy === strategy.id ? "bg-primary text-white" : "bg-white text-slate-300 group-hover/item:text-primary"
                         )}>
                            <strategy.icon size={32} />
                         </div>
                         <div className="space-y-1">
                            <span className={cn(
                              "font-display font-black text-4xl tracking-tight leading-none uppercase",
                              settings.k_strategy === strategy.id ? "text-white" : "text-slate-900"
                            )}>{strategy.label}</span>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{strategy.desc}</p>
                         </div>
                      </div>
                      <span className={cn(
                        "text-[11px] font-black px-6 py-2.5 rounded-xl border tracking-[0.2em] shadow-sm",
                        settings.k_strategy === strategy.id ? "bg-white/10 text-primary border-white/20" : "bg-white text-slate-400 border-slate-200"
                      )}>
                        {strategy.pct}
                      </span>
                    </div>
                    <div className={cn(
                      "h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mt-4",
                      settings.k_strategy === strategy.id ? "opacity-100" : "opacity-0"
                    )}>
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.5 }}
                        className="h-full bg-primary" 
                       />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 🔬 Mathematical Intelligence Section */}
          <section className="bg-slate-50 border border-slate-200 rounded-[4rem] p-16 lg:p-24 flex flex-col lg:flex-row gap-20 items-center relative overflow-hidden group shadow-inner">
            <div className="absolute inset-0 bg-primary/[0.01] pointer-events-none" />
            <div className="w-40 h-40 bg-white rounded-[3rem] flex items-center justify-center text-primary shadow-2xl border border-slate-100 shrink-0 group-hover:scale-110 transition-transform duration-1000 relative">
              <div className="absolute inset-0 bg-primary/[0.03] animate-ping rounded-[3rem]" />
              <Info size={72} className="text-primary/40 relative z-10" />
            </div>
            <div className="space-y-10 flex-1 text-center lg:text-left">
              <div className="space-y-4">
                 <h4 className="text-6xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">
                   {t.rich('bankroll.info_title', {
                     accent: (chunks) => <span className="text-primary italic">{chunks}</span>
                   })}
                 </h4>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em]">{t('bankroll.info_subtitle')}</p>
              </div>
              <p className="text-slate-500 font-medium text-2xl lg:text-3xl leading-relaxed max-w-6xl uppercase tracking-tight">
                {t.rich('bankroll.info_description', {
                  accent: (chunks) => <span className="text-slate-900 font-black">{chunks}</span>
                })}
              </p>
              <div className="flex flex-wrap justify-center lg:justify-start gap-8 pt-8">
                 <div className="px-8 py-5 bg-white border border-slate-200 rounded-2xl flex items-center gap-5 shadow-sm">
                    <ShieldCheck className="text-primary" size={24} />
                    <span className="text-[11px] font-black text-slate-600 uppercase tracking-[0.3em]">{t('bankroll.rec_kelly')}</span>
                 </div>
                 <div className="px-8 py-5 bg-slate-900 text-white rounded-2xl flex items-center gap-5 shadow-2xl shadow-slate-200">
                    <Activity className="text-primary" size={24} />
                    <span className="text-[11px] font-black uppercase tracking-[0.3em]">{t('bankroll.volatility_reduction')}</span>
                 </div>
              </div>
            </div>
          </section>

          {/* 🚨 Security & Risk Protocol */}
          <div className="bg-slate-950 rounded-[4rem] p-12 lg:p-16 flex flex-col md:flex-row items-center gap-12 border border-slate-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/[0.05] -translate-y-1/2 translate-x-1/2 rounded-full blur-[120px] pointer-events-none" />
            <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center text-amber-500 border border-white/10 group-hover:scale-110 transition-transform duration-700">
               <AlertTriangle size={40} className="animate-pulse" />
            </div>
            <div className="space-y-2 flex-1">
               <p className="text-primary text-[10px] font-black uppercase tracking-[0.5em] mb-4">{t('bankroll.safety_notice_title')}</p>
               <p className="text-lg text-slate-400 font-medium uppercase tracking-[0.2em] leading-relaxed relative z-10 max-w-6xl">
                 {t.rich('bankroll.safety_notice_desc', {
                   accent: (chunks) => <span className="text-white font-black">{chunks}</span>
                 })}
               </p>
            </div>
            <div className="flex items-center gap-4 bg-white/5 px-8 py-4 rounded-xl border border-white/10">
               <Lock size={18} className="text-slate-500" />
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('bankroll.protected_system')}</span>
            </div>
          </div>

        </div>
      </Mounted>
    </div>
  );
}
