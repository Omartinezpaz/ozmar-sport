'use client';

import React from 'react';
import { 
  Bell, 
  ShieldCheck, 
  Zap, 
  Info, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  Activity,
  Filter,
  Trash2,
  MoreVertical,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Mounted from '@/components/Mounted';
import { useT } from '@/hooks/useTranslations';


export default function NotificationsPage() {
  const t = useT('dashboard');

  const notifications = [
    {
      id: 1,
      title: t('notifications.mock.prediction_success'),
      message: t('notifications.mock.prediction_msg', { match: 'MÉXICO VS USA' }),
      type: "success",
      time: t('notifications.time.ago', { time: '5 MINUTOS' }),
      icon: CheckCircle2,
      priority: t('notifications.priorities.high')
    },
    {
      id: 2,
      title: t('notifications.mock.new_signal'),
      message: t('notifications.mock.new_signal_msg', { league: 'LALIGA', match: 'REAL MADRID VS BARCELONA', confidence: 92 }),
      type: "alert",
      time: t('notifications.time.ago', { time: '15 MINUTOS' }),
      icon: Zap,
      priority: t('notifications.priorities.critical')
    },
    {
      id: 3,
      title: t('notifications.mock.closing_imminent'),
      message: t('notifications.mock.closing_msg', { hours: 2, name: 'MUNDIAL ELITE' }),
      type: "info",
      time: t('notifications.time.ago', { time: '1 HORA' }),
      icon: Clock,
      priority: t('notifications.priorities.medium')
    }
  ];
  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-white min-h-screen pt-12">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* 🚀 Zen Elite Header */}
        <section className="relative z-10 px-2 lg:px-6 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto">
            <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-16">
              <div className="space-y-10 max-w-4xl">
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                      <Bell size={16} className="text-primary animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">{t('notifications.signal_center', { version: 'v4.8' })}</span>
                   </div>
                   <div className="h-px w-20 bg-slate-100" />
                   <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{t('notifications.real_time_stream')}</span>
                </div>
                
                <h1 className="text-h1 text-slate-900 leading-[0.9] tracking-tighter uppercase">
                  {t.rich('notifications.title', {
                     elite: (chunks) => <span className="text-primary italic">{chunks}</span>
                  })}
                </h1>
                
                <p className="text-slate-400 font-medium text-xl lg:text-3xl leading-relaxed max-w-3xl">
                  {t.rich('notifications.subtitle', {
                     highlight: (chunks) => <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                 <button className="h-20 px-10 bg-slate-900 text-white rounded-2xl font-display font-black text-xl tracking-widest hover:bg-primary transition-all shadow-xl shadow-slate-200 active:scale-95 flex items-center gap-4">
                    <Check size={24} /> {t('notifications.mark_all_read')}
                 </button>
                 <button className="h-20 w-20 bg-white border border-slate-200 text-slate-400 rounded-2xl flex items-center justify-center hover:text-rose-500 hover:border-rose-200 transition-all shadow-sm active:scale-95">
                    <Trash2 size={24} />
                 </button>
              </div>
            </header>
          </div>
        </section>

        {/* 🛰️ Notifications Feed (Zen Elite) */}
        <section className="relative z-10 px-2 lg:px-6">
          <div className="container max-w-[1200px] mx-auto space-y-10">
            
            <div className="flex items-center justify-between px-6">
               <div className="flex items-center gap-6">
                  <div className="w-1.5 h-10 bg-primary rounded-full shadow-[0_0_15px_rgba(29,158,117,0.4)]" />
                  <h2 className="text-3xl font-display font-black text-slate-900 uppercase tracking-tight">{t('notifications.recent_events')}</h2>
               </div>
               <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <Filter size={14} /> {t('notifications.filter_priority')}
               </div>
            </div>

            <div className="space-y-8">
              <AnimatePresence>
                {notifications.map((n, idx) => (
                  <motion.div 
                    key={n.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group bg-white border border-slate-200 rounded-[3rem] p-10 lg:p-14 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-2 h-full bg-slate-100 group-hover:bg-primary transition-colors" />
                    
                    <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
                       <div className={cn(
                         "w-28 h-28 rounded-[2.5rem] flex items-center justify-center shadow-inner shrink-0 group-hover:scale-105 transition-transform duration-700",
                         n.type === 'success' ? "bg-emerald-50 text-emerald-500" :
                         n.type === 'alert' ? "bg-rose-50 text-rose-500" :
                         "bg-blue-50 text-blue-500"
                       )}>
                         <n.icon size={48} className={cn(n.type === 'alert' && "animate-pulse")} />
                       </div>

                       <div className="flex-1 space-y-6 text-center md:text-left">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                             <div className="space-y-2">
                                <div className="flex items-center justify-center md:justify-start gap-4">
                                   <span className={cn(
                                     "text-[8px] font-black px-3 py-1 rounded-full border tracking-[0.2em]",
                                     n.priority === 'CRITICAL' ? "bg-rose-500 text-white border-rose-500" : "bg-slate-100 text-slate-400 border-slate-200"
                                   )}>{n.priority}</span>
                                   <h3 className="text-3xl lg:text-4xl font-display font-black text-slate-900 uppercase tracking-tight group-hover:text-primary transition-colors">{n.title}</h3>
                                </div>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">{n.time} • CANAL_SINCRO_SEGURO</p>
                             </div>
                             <div className="flex items-center gap-4">
                                <button className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 hover:text-primary hover:bg-white transition-all">
                                   <CheckCircle2 size={20} />
                                </button>
                                <button className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-white transition-all">
                                   <Trash2 size={20} />
                                </button>
                             </div>
                          </div>
                          <p className="text-slate-500 font-medium text-xl lg:text-2xl leading-relaxed uppercase tracking-tight max-w-4xl">
                            {n.message}
                          </p>
                       </div>
                    </div>

                    <div className="absolute bottom-0 right-0 p-8 opacity-[0.02] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
                       <Activity size={120} className="text-slate-900" />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Empty State (Zen Elite) */}
              <div className="py-32 text-center border-4 border-dashed border-slate-100 rounded-[4rem] bg-slate-50/30 space-y-8">
                 <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-xl border border-slate-50 text-slate-200">
                    <ShieldCheck size={48} />
                 </div>
                 <div className="space-y-2">
                    <p className="text-slate-900 font-display font-black text-2xl uppercase tracking-tighter">{t('notifications.clean_system')}</p>
                    <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">{t('notifications.no_signals')}</p>
                 </div>
              </div>
            </div>

          </div>
        </section>

        {/* 🛡️ Security Protocol Disclaimer */}
        <section className="container max-w-[1400px] mx-auto pb-24 pt-32 px-2 lg:px-6">
           <div className="bg-slate-900 rounded-[4rem] p-16 lg:p-24 relative overflow-hidden group border border-slate-800 shadow-2xl">
              <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.05] rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2" />
              <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
                 <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center text-primary shadow-2xl group-hover:scale-110 transition-transform duration-700">
                    <Activity size={48} />
                 </div>
                 <div className="space-y-6 text-center md:text-left">
                    <h4 className="text-5xl font-display font-black text-white uppercase tracking-tight leading-none">{t('notifications.security_protocol')}</h4>
                    <p className="text-slate-400 font-black text-xs lg:text-sm uppercase leading-relaxed tracking-[0.3em] max-w-5xl">
                       {t.rich('notifications.security_protocol_desc', {
                          elite: (chunks) => <span className="text-white">{chunks}</span>,
                          highlight: (chunks) => <span className="text-primary italic">{chunks}</span>
                       })}
                    </p>
                 </div>
              </div>
           </div>
        </section>
      </Mounted>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
