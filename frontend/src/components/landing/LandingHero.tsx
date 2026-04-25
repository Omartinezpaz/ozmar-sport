"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, Send } from "lucide-react";

interface HeroStats {
  win_rate: number;
  total_predictions: number;
  current_streak: number;
}

export const LandingHero: React.FC = () => {
  const [stats, setStats] = useState<HeroStats>({ win_rate: 73.4, total_predictions: 1200, current_streak: 5 });

  useEffect(() => {
    fetch("/api/v1/stats/track-record/public")
      .then(res => res.json())
      .then(json => {
        if (json.data) {
           setStats({
              win_rate: json.data.win_rate,
              total_predictions: json.data.total_predictions,
              current_streak: json.data.current_streak
           });
        }
      })
      .catch(err => console.error("Error loading hero stats", err));
  }, []);

  return (
    <section className="relative pt-10 pb-24 overflow-hidden bg-white">
      {/* Mesh Gradient Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#1D9E75] blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500 blur-[150px]" />
      </div>

      <div className="container max-w-[1400px] mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center relative z-10">
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-slate-100 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1D9E75] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1D9E75]"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1D9E75]">
              Generación de Datos IA v2.4
            </span>
          </div>

          <h1 className="text-[72px] md:text-[110px] lg:text-[130px] font-black leading-[0.85] text-slate-950 uppercase font-bebas tracking-tighter">
            EL FUTURO DEL <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-950 to-slate-500">DEPORTE</span> <br />
            <span className="text-[#1D9E75] italic">ESTÁ AQUÍ</span>
          </h1>

          <p className="max-w-xl text-slate-500 text-lg font-medium leading-relaxed font-barlow border-l-4 border-[#1D9E75] pl-6">
            Analizamos más de 1.0M de variables por partido para entregarte las predicciones con mayor probabilidad de éxito del mercado.
          </p>

          <div className="flex flex-wrap gap-6 items-center pt-4">
            <Button size="lg" className="h-20 px-10 bg-[#1D9E75] hover:bg-slate-950 text-slate-950 hover:text-white rounded-none font-black text-2xl font-bebas tracking-widest transition-all group shadow-[8px_8px_0px_#0000001a] hover:shadow-none" asChild>
              <Link href="/register">
                REGÍSTRATE GRATIS <ArrowRight className="ml-4 w-6 h-6 transition-transform group-hover:translate-x-2" />
              </Link>
            </Button>
            
            <Link href="https://t.me/OZMARSportsBot" className="flex items-center gap-3 text-xs font-black uppercase tracking-widest hover:text-[#1D9E75] group transition-all">
              <div className="w-12 h-12 rounded-full border-2 border-slate-200 flex items-center justify-center group-hover:border-[#1D9E75] group-hover:bg-[#1D9E75]/5">
                <Send className="w-5 h-5 text-slate-950" />
              </div>
              Telegram Bot IA
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="flex items-center gap-10 pt-8">
            <div className="hs">
              <span className="block text-4xl font-black font-bebas text-slate-950">{stats.win_rate}%</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Accuracy</span>
            </div>
            <div className="w-px h-10 bg-slate-200 rotate-12" />
            <div className="hs">
              <span className="block text-4xl font-black font-bebas text-slate-950">{stats.total_predictions}+</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Predicciones</span>
            </div>
            <div className="w-px h-10 bg-slate-200 rotate-12" />
            <div className="hs">
              <span className="block text-4xl font-black font-bebas text-slate-950">+{stats.current_streak}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Racha W/W/W</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative hidden lg:block">
           <div className="relative z-10 skew-y-3 hover:skew-y-0 transition-transform duration-700">
             <Image 
                src="/futuristic_soccer_ai_dashboard_1776743015207.png" 
                alt="Ozmar AI Dashboard" 
                width={700} height={900}
                className="rounded-[2rem] shadow-2xl grayscale hover:grayscale-0 transition-all duration-700"
             />
             <div className="absolute -top-6 -right-6 bg-slate-950 text-white p-6 rounded-2xl shadow-xl rotate-3">
                <div className="text-[10px] font-black text-[#1D9E75] tracking-widest mb-1 uppercase">Top Value Bet</div>
                <div className="text-2xl font-black font-bebas">ARS @ 2.10</div>
             </div>
           </div>
           {/* Decorative elements */}
           <div className="absolute -bottom-10 -left-10 w-40 h-40 border-8 border-slate-100 rounded-full z-0" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-radial-gradient from-[#1D9E75]/10 to-transparent blur-[100px] z-0" />
        </div>
      </div>
    </section>
  );
};
