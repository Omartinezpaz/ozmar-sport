'use client';

import React from 'react';
import Link from 'next/link';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { Trophy, ChevronRight, Sparkles, Globe, Activity, Zap } from 'lucide-react';
import useSWR from 'swr';
import { competitionsApi } from '@/lib/api';
import Mounted from '@/components/Mounted';
import { motion } from 'framer-motion';
import { SectionTitle } from '@/components/public/SectionTitle';

// ─── Tipos ────────────────────────────────────────────────────────────────────

type Competition = {
  id: number;
  name: string;
  slug?: string;
  logo_url?: string;
  type: string;
  country?: {
    name: string;
    flag_url?: string;
  };
};

// ─── Constantes ───────────────────────────────────────────────────────────────

const POPULAR_NAMES = ['Primera Division', 'Premier League', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League'];

export function LigasClient() {
  const { data: competitions, isLoading } = useSWR('competitions', competitionsApi.getAll);

  const popularLeagues = competitions 
    ? (competitions as Competition[])
        .filter(c => POPULAR_NAMES.some(name => c.name.includes(name)))
        .slice(0, 6)
        .map(c => ({
          ...c,
          displayCountry: c.name.includes('Primera') ? 'España' : 
                         c.name.includes('Premier') ? 'Inglaterra' : 
                         c.name.includes('Serie') ? 'Italia' : 
                         c.name.includes('Bundes') ? 'Alemania' : 
                         c.name.includes('Ligue') ? 'Francia' : 'Europa',
          flag: c.name.includes('Primera') ? '🇪🇸' : 
                c.name.includes('Premier') ? '🏴󠁧󠁢󠁥󠁮󠁧󠁿' : 
                c.name.includes('Serie') ? '🇮🇹' : 
                c.name.includes('Bundes') ? '🇩🇪' : 
                c.name.includes('Ligue') ? '🇫🇷' : '🇪🇺'
        }))
    : [];

  return (
    <main className="min-h-screen bg-white font-barlow selection:bg-emerald-500 selection:text-slate-950">
      
      {/* 🏟️ HERO SECTION - DARK ELITE */}
      <section className="bg-slate-950 pt-[180px] pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 oz-grid opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        
        <div className="container max-w-7xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-center md:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <Sparkles size={12} className="text-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Competiciones Globales</span>
            </div>
            <h1 className="text-6xl md:text-9xl font-black font-bebas text-white uppercase tracking-tighter leading-[0.8] mb-4">
              TODAS LAS <span className="text-emerald-500 italic">LIGAS</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-2xl font-medium tracking-wide leading-relaxed">
              Explora las estadísticas más profundas y predicciones IA <br className="hidden md:block" />
              de las mejores competiciones del mundo.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 📊 CONTENT SECTION - WHITE ELITE */}
      <section className="py-24 px-6 bg-white relative z-20 -mt-10 rounded-t-[3rem]">
        <div className="container max-w-7xl mx-auto">
          <Mounted>
            
            {/* Popular Leagues Grid */}
            <div className="space-y-12 mb-32">
              <SectionTitle icon={Zap} title="Ligas" highlight="Destacadas" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                  Array(6).fill(0).map((_, i) => (
                    <div key={i} className="h-[280px] bg-slate-50 border border-slate-100 rounded-[2.5rem] animate-pulse" />
                  ))
                ) : popularLeagues.map((league, idx) => (
                  <motion.div
                    key={league.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link 
                      href={`/ligas/${league.slug || league.id}`}
                      className="group relative block aspect-[4/3] overflow-hidden bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-slate-200/50"
                    >
                      {/* Background Effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                      <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-700">
                        <span className="text-9xl">{league.flag}</span>
                      </div>

                      <div className="absolute inset-0 p-10 flex flex-col justify-end">
                        <div className="space-y-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">
                            {league.displayCountry}
                          </span>
                          <h3 className="text-4xl font-black font-bebas text-white uppercase leading-none tracking-tight">
                            {league.name.replace('Primera Division', 'La Liga')}
                          </h3>
                          <div className="flex items-center gap-3 pt-4 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Ver Análisis Elite</span>
                            <ChevronRight size={14} className="text-emerald-500 group-hover:translate-x-2 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* All Competitions List */}
            <div className="space-y-12">
              <SectionTitle icon={Trophy} title="Otras" highlight="Competiciones" />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {isLoading ? (
                  Array(12).fill(0).map((_, i) => (
                    <div key={i} className="h-16 bg-slate-50 border border-slate-100 rounded-2xl animate-pulse" />
                  ))
                ) : (competitions as Competition[])?.map((comp, idx) => (
                  <motion.div
                    key={comp.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.02 }}
                  >
                    <Link 
                      href={`/ligas/${comp.slug || comp.id}`}
                      className="flex items-center justify-between px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-950 hover:border-slate-950 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center overflow-hidden p-1 shadow-sm group-hover:border-emerald-500/50">
                          {comp.logo_url ? (
                            <ResilientImage 
                              src={comp.logo_url} 
                              alt={comp.name} 
                              width={24} 
                              height={24} 
                            />
                          ) : (
                            <Globe size={14} className="text-slate-300 group-hover:text-emerald-500" />
                          )}
                        </div>
                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-wider group-hover:text-white transition-colors">
                          {comp.name}
                        </span>
                      </div>
                      <ChevronRight size={14} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </Mounted>
        </div>
      </section>

      {/* 🛡️ FOOTER SECTION - DARK ELITE */}
      <footer className="bg-slate-950 py-16 border-t border-white/5">
        <div className="container max-w-7xl mx-auto px-6 text-center space-y-8">
           <div className="flex justify-center gap-12 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
              <Trophy size={32} className="text-white" />
              <Activity size={32} className="text-white" />
              <Zap size={32} className="text-white" />
           </div>
           <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.5em] leading-loose max-w-2xl mx-auto">
             OZMAR SPORT • PLATAFORMA DE ANÁLISIS DE DATOS DE ALTO RENDIMIENTO <br/>
             SISTEMA PROPIETARIO DE PREDICCIÓN CON INTELIGENCIA ARTIFICIAL <br/>
             NO ENTREGAMOS PREMIOS NI GESTIONAMOS APUESTAS DE NINGUNA CLASE
           </p>
        </div>
      </footer>
    </main>
  );
}
