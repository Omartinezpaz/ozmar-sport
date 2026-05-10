'use client';

import React from 'react';
import QuinielaActivityTable from '@/components/dashboard/QuinielaActivityTable';
import JoinQuinielaButton from '@/components/quiniela/JoinQuinielaButton';
import Link from 'next/link';
import { Trophy, Zap, Globe, Calendar, ArrowUpRight } from 'lucide-react';
import Mounted from '@/components/Mounted';
import { useT, useLocale } from '@/hooks/useTranslations';
import { useQuinielas } from '@/hooks/useQuinielas';

export default function QuinielasPage() {
  const t = useT('quinielas');
  const { getLocalizedPath } = useLocale();
  const { entries, activeQuinielas, isLoading } = useQuinielas();

  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-white min-h-screen pt-32">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* 🚀 Zen Elite Institutional Header */}
        <section className="relative z-10 px-6 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto">
            <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-16">
              <div className="space-y-10 max-w-4xl">
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                      <Zap size={16} className="text-primary animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">{t('dashboard.v4_system')}</span>
                   </div>
                   <div className="h-px w-20 bg-slate-100" />
                   <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{t('dashboard.operations_pool')}</span>
                </div>
                
                <h1 className="text-h1 text-slate-900 leading-[0.9] tracking-tighter uppercase font-black">
                  {t.rich('dashboard.my_quinielas_header', {
                    italic: (chunks) => <span className="text-primary italic">{chunks}</span>
                  })}
                </h1>
                
                <p className="text-slate-400 font-medium text-xl lg:text-3xl leading-relaxed max-w-3xl">
                  {t.rich('dashboard.my_quinielas_desc', {
                    elite: (chunks) => <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
                  })}
                </p>
              </div>
              
              <div className="flex flex-wrap items-center gap-8 relative z-10">
                <JoinQuinielaButton />
                <button className="h-24 px-12 bg-white border border-slate-200 rounded-[2rem] flex items-center justify-center gap-6 font-display font-black text-3xl tracking-widest text-slate-900 hover:bg-slate-50 transition-all shadow-xl shadow-slate-200 group">
                  <Calendar size={28} className="text-primary group-hover:scale-110 transition-transform" /> {t('dashboard.calendar')}
                </button>
              </div>
            </header>
          </div>
        </section>

        {/* 📊 Active Entries Section */}
        <section className="relative z-10 px-6">
          <div className="container max-w-[1400px] mx-auto">
            {!isLoading && entries.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-[4rem] p-32 text-center relative overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[150px] pointer-events-none" />
                
                <div className="relative z-10 w-32 h-32 bg-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-12 border border-slate-100 shadow-2xl group-hover:scale-110 transition-transform duration-700">
                  <Trophy className="text-primary opacity-20 group-hover:opacity-100 transition-opacity" size={60} />
                </div>
                
                <h3 className="text-6xl font-display font-black text-slate-900 mb-6 uppercase tracking-tight">{t('dashboard.no_entries_title')}</h3>
                <p className="text-slate-400 text-xl font-black uppercase tracking-[0.3em] max-w-2xl mx-auto mb-16 leading-relaxed">
                  {t('dashboard.no_entries_desc')}
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
                   <button className="h-20 px-16 bg-slate-900 text-white font-display font-black text-2xl rounded-2xl hover:bg-primary transition-all shadow-2xl shadow-slate-200 tracking-widest uppercase">
                      {t('dashboard.request_alerts')}
                   </button>
                   <button className="h-20 px-16 bg-white border border-slate-200 text-slate-900 font-display font-black text-2xl rounded-2xl hover:bg-slate-50 transition-all tracking-widest uppercase">
                      {t('dashboard.game_rules_alt')}
                   </button>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
                 <QuinielaActivityTable entries={entries} />
              </div>
            )}
          </div>
        </section>

        {/* 🌎 Global Quinielas Section */}
        <section className="relative z-10 px-6 pt-24">
           <div className="container max-w-[1400px] mx-auto">
              <ActiveQuinielasSection activeQuinielas={activeQuinielas} getLocalizedPath={getLocalizedPath} t={t} />
           </div>
        </section>
      </Mounted>
    </div>
  );
}

function ActiveQuinielasSection({ activeQuinielas, getLocalizedPath, t }: any) {
  if (activeQuinielas.length === 0) return null;

  return (
    <div className="space-y-16">
      <div className="flex items-center justify-between border-b border-slate-100 pb-10">
         <div className="flex items-center gap-8">
            <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-[1.5rem] flex items-center justify-center text-primary shadow-sm">
               <Globe size={28} />
            </div>
            <div className="space-y-2">
               <h2 className="text-4xl lg:text-5xl font-display font-black text-slate-900 uppercase tracking-tight">
                 {t.rich('dashboard.global_quinielas', {
                   primary: (chunks: any) => <span className="text-primary">{chunks}</span>
                 })}
               </h2>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">{t('dashboard.global_quinielas_desc')}</p>
            </div>
         </div>
         <div className="hidden md:flex items-center gap-4 bg-primary/5 border border-primary/10 rounded-2xl px-6 py-3">
            <Zap size={16} className="text-primary animate-pulse" />
            <span className="text-[10px] text-primary font-black uppercase tracking-widest">{t('dashboard.active_pools_badge')}</span>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {activeQuinielas.map((q: any) => (
          <div key={q.id} className="bg-white border border-slate-200 p-10 rounded-[3rem] hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 group relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/[0.01] -translate-y-12 translate-x-12 rounded-full blur-2xl group-hover:bg-primary/[0.03] transition-colors" />
             
             <div className="flex items-center justify-between mb-10 relative z-10">
                <span className="px-5 py-2 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-xl tracking-widest border border-primary/10">
                   {t('dashboard.status_open')}
                </span>
                <span className="text-slate-200 font-display font-black text-4xl group-hover:text-primary/20 transition-colors">#{q.id}</span>
             </div>
             
             <h3 className="text-4xl font-display font-black text-slate-900 uppercase tracking-tight mb-3 group-hover:text-primary transition-colors duration-500 leading-none">
                {q.name}
             </h3>
             <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-12">
                {t('dashboard.week_label', { week: q.season_week })} • {t('dashboard.matches_count_label', { count: q.matches_count || 10 })}
             </p>
             
             <div className="flex items-center justify-between pt-10 border-t border-slate-100 relative z-10">
                <div className="space-y-1">
                   <p className="text-slate-300 text-[9px] font-black uppercase tracking-[0.2em]">{t('dashboard.prize_pool_label')}</p>
                   <p className="text-slate-900 font-display font-black text-4xl tracking-tighter leading-none">{q.prize_pool || t('dashboard.honor_level')}</p>
                </div>
                <Link 
                  href={getLocalizedPath(`/dashboard/quinielas/${q.id}`)}
                  className="w-16 h-16 bg-slate-900 text-white rounded-[1.25rem] flex items-center justify-center hover:bg-primary transition-all duration-500 shadow-xl shadow-slate-200 group-hover:scale-105"
                >
                  <ArrowUpRight size={28} />
                </Link>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
