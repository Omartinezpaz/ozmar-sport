import React from "react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";
import { Zap, ShieldCheck, Trophy, Target } from "lucide-react";

export const metadata: Metadata = generateSeo({
  title: "Sobre Nosotros | Ozmar Sport",
  description: "Conoce a Ozmar Sport, la plataforma líder en análisis estadístico deportivo impulsado por Inteligencia Artificial.",
  url: "/about",
});

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-slate-950 pt-[160px] pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        <div className="container max-w-[1200px] mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] text-[10px] font-black tracking-[0.2em] uppercase mb-8">
            NUESTRA MISIÓN
          </div>
          <h1 className="text-[clamp(3rem,7vw,7rem)] font-black font-bebas leading-[0.8] text-white uppercase tracking-tighter mb-6">
            REDEFINIENDO EL <span className="text-[#1D9E75] block md:inline">ANÁLISIS DEPORTIVO</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] max-w-2xl mx-auto mb-10">
            Fusionamos algoritmos avanzados de IA con datos en tiempo real para ofrecer la ventaja estadística definitiva.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-24 px-6 bg-white">
        <div className="container max-w-[1000px] mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <h2 className="text-4xl font-black font-bebas text-slate-900 uppercase tracking-tight">¿Quiénes Somos?</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Ozmar Sport nació de la necesidad de profesionalizar el análisis deportivo. En un mundo saturado de información, nuestra misión es filtrar el ruido y proporcionar señales de valor puro basadas en modelos matemáticos como Dixon-Coles y redes neuronales especializadas.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                No creemos en la suerte, creemos en la probabilidad. Nuestro equipo de científicos de datos e ingenieros de software trabaja incansablemente para que cada predicción sea el resultado de miles de simulaciones.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                <Zap className="text-emerald-500" size={32} />
                <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Velocidad</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Procesamiento en milisegundos.</p>
              </div>
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                <ShieldCheck className="text-emerald-500" size={32} />
                <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Rigor</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Modelos auditados diariamente.</p>
              </div>
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                <Trophy className="text-emerald-500" size={32} />
                <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Éxito</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimización de rentabilidad.</p>
              </div>
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                <Target className="text-emerald-500" size={32} />
                <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Precisión</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Análisis xG institucional.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
