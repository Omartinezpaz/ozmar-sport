import React from "react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";
import { Search, BookOpen, MessageCircle, HelpCircle } from "lucide-react";

export const metadata: Metadata = generateSeo({
  title: "Centro de Ayuda | Ozmar Sport",
  description: "Encuentra respuestas a tus preguntas y aprende a usar Ozmar Sport.",
  url: "/help",
});

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="bg-slate-950 pt-[160px] pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        <div className="container max-w-[1200px] mx-auto relative z-10 text-center space-y-12">
          <h1 className="text-6xl md:text-8xl font-black font-bebas text-white uppercase tracking-tighter">
            ¿CÓMO PODEMOS <span className="text-emerald-500">AYUDARTE?</span>
          </h1>
          
          <div className="max-w-2xl mx-auto relative">
             <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={24} />
             <input type="text" className="w-full h-20 bg-white/5 border border-white/10 rounded-[2rem] pl-16 pr-8 font-bold text-white text-lg focus:border-emerald-500 outline-none transition-all" placeholder="BUSCAR GUÍAS O PREGUNTAS..." />
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-white">
        <div className="container max-w-[1200px] mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-12 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-6 hover:border-emerald-500/30 transition-all group">
              <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-emerald-500 shadow-xl group-hover:scale-110 transition-transform">
                <BookOpen size={24} />
              </div>
              <h3 className="text-2xl font-black font-bebas text-slate-900 uppercase tracking-widest">Guía de Inicio</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Aprende los conceptos básicos del análisis xG y cómo interpretar nuestras señales de IA.</p>
              <button className="text-[10px] font-black uppercase tracking-widest text-emerald-500 group-hover:translate-x-2 transition-all flex items-center gap-2">LEER MÁS →</button>
            </div>

            <div className="p-12 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-6 hover:border-emerald-500/30 transition-all group">
              <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-emerald-500 shadow-xl group-hover:scale-110 transition-transform">
                <MessageCircle size={24} />
              </div>
              <h3 className="text-2xl font-black font-bebas text-slate-900 uppercase tracking-widest">Preguntas Frecuentes</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Respuestas rápidas sobre suscripciones, métodos de pago y precisión de algoritmos.</p>
              <button className="text-[10px] font-black uppercase tracking-widest text-emerald-500 group-hover:translate-x-2 transition-all flex items-center gap-2">VER FAQ →</button>
            </div>

            <div className="p-12 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-6 hover:border-emerald-500/30 transition-all group">
              <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-emerald-500 shadow-xl group-hover:scale-110 transition-transform">
                <HelpCircle size={24} />
              </div>
              <h3 className="text-2xl font-black font-bebas text-slate-900 uppercase tracking-widest">Soporte Técnico</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">¿Tienes problemas con tu cuenta? Abre un ticket y nuestro equipo te ayudará en menos de 24h.</p>
              <button className="text-[10px] font-black uppercase tracking-widest text-emerald-500 group-hover:translate-x-2 transition-all flex items-center gap-2">ABRIR TICKET →</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
