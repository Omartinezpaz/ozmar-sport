import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, ChevronRight } from "lucide-react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeo({
    title: "Predicciones Deportivas IA Hoy | Ozmar Sport",
    description: "Análisis estadístico Dixon-Coles en tiempo real para fútbol, baloncesto y más. Predicciones con xG y valor esperado.",
    url: "/predicciones",
    type: "website"
  });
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

export default async function PublicPredictionsPage() {
  const predictions = await getFeaturedPredictions();

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="container max-w-[1200px] mx-auto">
        <div className="mb-16 space-y-4 text-center">
          <h1 className="text-[80px] font-black font-bebas leading-[0.8] text-slate-950 uppercase tracking-tighter">
            PREDICCIONES <span className="text-[#1D9E75]">IA HOY</span>
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">
            Análisis estadístico Dixon-Coles en tiempo real
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {predictions.map((p: any) => (
            <Card key={p.id} className="group overflow-hidden border-slate-200 hover:border-[#1D9E75] transition-all rounded-[2rem] bg-white shadow-xl">
              <div className="bg-slate-950 p-4 flex justify-between items-center text-white">
                <span className="text-[10px] font-black tracking-widest uppercase">
                  {p.competition || "PREMIUM LEAGUE"}
                </span>
                <Badge className="bg-[#1D9E75] text-[9px]">AI CONFIDENCE: {p.confidence_score}%</Badge>
              </div>

              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between text-center">
                  <div className="flex-1 space-y-2">
                     <div className="w-12 h-12 bg-slate-100 rounded-full mx-auto flex items-center justify-center text-2xl">⚽</div>
                     <span className="block text-sm font-black uppercase font-bebas">{p.home_team}</span>
                  </div>
                  <div className="px-4 font-bebas text-2xl text-slate-300 italic">VS</div>
                  <div className="flex-1 space-y-2">
                     <div className="w-12 h-12 bg-slate-100 rounded-full mx-auto flex items-center justify-center text-2xl">⚽</div>
                     <span className="block text-sm font-black uppercase font-bebas">{p.away_team}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-4 border-y border-slate-100">
                  <div className="text-center">
                     <div className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">LOCAL</div>
                     <div className="text-lg font-black font-bebas">{(p.home_win_prob * 100).toFixed(0)}%</div>
                  </div>
                  <div className="text-center">
                     <div className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">EMPATE</div>
                     <div className="text-lg font-black font-bebas">{(p.draw_prob * 100).toFixed(0)}%</div>
                  </div>
                  <div className="text-center">
                     <div className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">VISITA</div>
                     <div className="text-lg font-black font-bebas">{(p.away_win_prob * 100).toFixed(0)}%</div>
                  </div>
                </div>

                <Link 
                  href={`/login?callbackUrl=/dashboard/picks`}
                  className="w-full h-14 bg-slate-950 text-white flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest hover:bg-[#1D9E75] transition-all rounded-xl"
                >
                  <Zap size={14} className="text-[#1D9E75] group-hover:text-white" />
                  VER ANÁLISIS COMPLETO (XG + DC)
                  <ChevronRight size={14} />
                </Link>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-20 p-12 bg-[#1D9E75] rounded-[3rem] text-slate-950 text-center space-y-6">
            <h2 className="text-5xl font-black font-bebas uppercase leading-none">¿Quieres ganar ventaja sobre el mercado?</h2>
            <p className="font-bold text-lg max-w-2xl mx-auto opacity-80">
              Únete a nuestros +5,000 usuarios Élite que reciben señales de valor detectadas por nuestro algoritmo Dixon-Coles v2.4.
            </p>
            <div className="flex justify-center gap-4 pt-4">
               <Link href="/register" className="bg-slate-950 text-white px-10 h-16 flex items-center justify-center font-black uppercase tracking-widest rounded-none shadow-[8px_8px_0px_rgba(0,0,0,0.2)] hover:bg-white hover:text-slate-950 transition-all">
                  CREAR CUENTA GRATIS
               </Link>
            </div>
        </div>
      </div>
    </div>
  );
}
