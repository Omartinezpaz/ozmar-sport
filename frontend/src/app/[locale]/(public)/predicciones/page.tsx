import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, ChevronRight } from "lucide-react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";

import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  try {
    const seoPackage = await seoApi.getMetadata('/predicciones', locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[PredictionsPage] SEO Error:", error);
    return generateSeo({
      title: "Predicciones Deportivas IA Hoy | Ozmar Sport",
      description: "Análisis estadístico Dixon-Coles en tiempo real para fútbol, baloncesto y más. Predicciones con xG y valor esperado.",
      url: "/predicciones",
      type: "website"
    });
  }
}

async function getFeaturedPredictions() {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
  try {
    const res = await fetch(`${backendUrl}/api/v1/predictions/featured?limit=12`, {
      next: { revalidate: 300 } // Cache 5 min
    });
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error("Error fetching predictions:", err);
    return [];
  }
}

import { CompetitionSearch } from "@/components/predictions/CompetitionSearch";

export default async function PublicPredictionsPage({ params: { locale } }: { params: { locale: string } }) {
  const [predictions, seoPackage] = await Promise.all([
    getFeaturedPredictions(),
    seoApi.getMetadata('/predicciones', locale).catch(() => null)
  ]);

  const jsonLd = seoPackage?.json_ld || [{
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Predicciones Deportivas IA - Ozmar Sport",
    "description": "Lista de predicciones y análisis de valor generados por Inteligencia Artificial para los partidos de hoy.",
    "breadcrumb": {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Inicio",
          "item": "https://ozmar-sports.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Predicciones",
          "item": "https://ozmar-sports.com/predicciones"
        }
      ]
    }
  }];

  return (
    <main className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      {/* Hero Section - Dark */}
      <section className="bg-slate-950 pt-[120px] pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        <div className="container max-w-[1400px] mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] text-[10px] font-black tracking-[0.2em] uppercase mb-8">
            <Zap size={12} fill="currentColor" />
            VANTAGE ALGORITHM V4.0
          </div>
          <h1 className="text-[clamp(3rem,7vw,7rem)] font-black font-bebas leading-[0.8] text-white uppercase tracking-tighter mb-6">
            PREDICCIONES <span className="text-[#1D9E75] block md:inline">IA ÉLITE</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] max-w-xl mx-auto mb-10">
            Análisis estadístico Dixon-Coles en tiempo real • Probabilidad Pura • Sin Sesgos
          </p>
          
          <CompetitionSearch />
        </div>
      </section>

      {/* Predictions Section - White */}
      <section className="py-16 px-6 bg-white">
        <div className="container max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {predictions.map((p: any) => (
              <Card key={p.id} className="group overflow-hidden border-slate-200 hover:border-emerald-500/30 transition-all duration-500 rounded-[2.5rem] bg-white shadow-2xl shadow-slate-200/50">
                <div className="bg-slate-950 p-4 flex justify-between items-center text-white">
                  <span className="text-[9px] font-black tracking-widest uppercase text-slate-400">
                    {p.competition || "PREMIUM LEAGUE"}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-tighter">
                      AI {p.confidence_score}%
                    </span>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  <div className="flex items-center justify-between text-center gap-4">
                    <div className="flex-1 space-y-3">
                       <div className="w-14 h-14 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-inner border border-slate-100 group-hover:scale-110 transition-transform duration-500">⚽</div>
                       <span className="block text-xs font-black uppercase font-bebas text-slate-900 tracking-tight leading-none truncate">{p.home_team}</span>
                    </div>
                    <div className="font-bebas text-2xl text-slate-200 italic tracking-tighter">VS</div>
                    <div className="flex-1 space-y-3">
                       <div className="w-14 h-14 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-inner border border-slate-100 group-hover:scale-110 transition-transform duration-500">⚽</div>
                       <span className="block text-xs font-black uppercase font-bebas text-slate-900 tracking-tight leading-none truncate">{p.away_team}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 py-6 border-y border-slate-100">
                    <div className="text-center">
                       <div className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">LOCAL</div>
                       <div className="text-2xl font-black font-bebas text-slate-900">{(p.home_win_prob * 100).toFixed(0)}%</div>
                    </div>
                    <div className="text-center">
                       <div className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">EMPATE</div>
                       <div className="text-2xl font-black font-bebas text-slate-400">{(p.draw_prob * 100).toFixed(0)}%</div>
                    </div>
                    <div className="text-center">
                       <div className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">VISITA</div>
                       <div className="text-2xl font-black font-bebas text-slate-900">{(p.away_win_prob * 100).toFixed(0)}%</div>
                    </div>
                  </div>

                  <Link 
                    href={`/login?callbackUrl=/dashboard/picks`}
                    className="w-full h-14 bg-slate-950 text-white flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all rounded-2xl group/btn"
                  >
                    <Zap size={14} className="text-emerald-500 group-hover/btn:text-white group-hover/btn:scale-110 transition-all" />
                    DESBLOQUEAR ANÁLISIS
                    <ChevronRight size={14} className="opacity-50 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Dark */}
      <section className="py-20 px-6 bg-slate-950 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
        <div className="container max-w-[1200px] mx-auto relative z-10">
          <div className="bg-white/5 border border-white/10 p-12 md:p-16 rounded-[4rem] text-center space-y-8 backdrop-blur-xl">
              <h2 className="text-6xl md:text-8xl font-black font-bebas uppercase leading-[0.8] text-white tracking-tighter">
                ¿LISTO PARA EL <span className="text-emerald-500">SIGUIENTE NIVEL?</span>
              </h2>
              <p className="font-bold text-lg text-slate-400 max-w-2xl mx-auto uppercase tracking-wide leading-relaxed">
                Únete a los usuarios Élite que reciben señales de valor detectadas por nuestro algoritmo Dixon-Coles v2.4.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                 <Link href="/register" className="bg-emerald-500 text-slate-950 px-12 h-16 flex items-center justify-center font-black uppercase tracking-widest rounded-2xl hover:bg-white hover:scale-105 transition-all text-sm">
                    CREAR CUENTA GRATIS
                 </Link>
                 <Link href="/track-record" className="bg-white/5 text-white border border-white/10 px-12 h-16 flex items-center justify-center font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all text-sm">
                    VER RESULTADOS
                 </Link>
              </div>

              {/* Legal Disclaimer */}
              <div className="pt-12 mt-12 border-t border-white/5">
                <p className="text-[10px] text-slate-500 font-black tracking-[0.3em] uppercase max-w-2xl mx-auto leading-loose">
                  Ozmar Sport es una plataforma de análisis estadístico deportivo basado en IA. 
                  <span className="text-emerald-500"> No entregamos premios ni gestionamos apuestas.</span> 
                  Todo el contenido es informativo y orientado a la optimización de predicciones.
                </p>
              </div>
          </div>
        </div>
      </section>
    </main>
  );
}
