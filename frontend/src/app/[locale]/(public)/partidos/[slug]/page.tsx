import { notFound } from "next/navigation";
import { Metadata } from "next";
import { matchesApi, predictionsApi } from "@/lib/api";
import { PredictionCard } from "@/components/predictions/PredictionCard";
import { seoApi } from "@/lib/api";
import { generateMatchJsonLd, generateSeo, mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Trophy, MapPin, Users, BarChart3, Brain, ArrowUpRight, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { OzmarIcon } from "@/components/common/OzmarIcon";
import Link from "next/link";
import { SectionTitle } from "@/components/public/SectionTitle";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PageProps {
  params: { slug: string; locale: string };
}

export const revalidate = 60;

// ─── Lógica de Datos ─────────────────────────────────────────────────────────

async function getMatchData(matchSlug: string) {
  try {
    // Extraer el ID del final del slug (ej: equipo-a-vs-equipo-b-123)
    const matchIdMatch = matchSlug.match(/-(\d+)$/);
    const id = matchIdMatch ? Number(matchIdMatch[1]) : Number(matchSlug);

    if (isNaN(id)) return null;

    const [match, prediction] = await Promise.all([
      matchesApi.getById(id),
      predictionsApi.getByMatch(id).catch(() => null),
    ]);
    
    return { match, prediction };
  } catch (error) {
    console.error("[MatchPage] Error fetching data:", error);
    return null;
  }
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const matchIdMatch = params.slug.match(/-(\d+)$/);
  const id = matchIdMatch ? Number(matchIdMatch[1]) : Number(params.slug);

  if (isNaN(id)) return { title: "Partido no encontrado" };

  try {
    const seoPackage = await seoApi.getMetadata(`/partidos/${params.slug}`, params.locale, id);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[MatchPage] SEO Error:", error);
    // Fallback manual si el servicio de SEO falla
    const data = await getMatchData(params.slug);
    if (!data?.match) return { title: "Partido no encontrado" };
    
    return {
      title: `${data.match.home_team.name} vs ${data.match.away_team.name} — Predicción IA`,
      description: `Análisis predictivo con IA para ${data.match.competition.name}`
    };
  }
}

// ─── Página Principal ────────────────────────────────────────────────────────

export default async function MatchPage({ params }: PageProps) {
  const matchIdMatch = params.slug.match(/-(\d+)$/);
  const id = matchIdMatch ? Number(matchIdMatch[1]) : Number(params.slug);
  
  const [data, seoPackage] = await Promise.all([
    getMatchData(params.slug),
    seoApi.getMetadata(`/partidos/${params.slug}`, params.locale, id).catch(() => null)
  ]);

  if (!data?.match) notFound();
  
  const { match, prediction } = data;
  const isLive = match.status === "live" || match.status === "in_play";
  
  // Usar JSON-LD del paquete SEO si está disponible, si no, generarlo localmente
  const jsonLd = seoPackage?.json_ld || [generateMatchJsonLd(match, prediction || undefined)];
  
  return (
    <main className="min-h-screen bg-slate-950 font-barlow selection:bg-emerald-500 selection:text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      
      {/* 🏟️ HERO SEGMENT - DARK ELITE */}
      <section className="relative pt-[140px] pb-16 overflow-hidden">
        <div className="absolute inset-0 oz-grid opacity-20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950 opacity-90 pointer-events-none" />
        
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          {/* Match Status Bar */}
          <div className="flex justify-center mb-12">
            <div className={cn(
              "inline-flex items-center gap-4 px-5 py-1.5 border rounded-full backdrop-blur-xl",
              isLive ? "border-red-500/20 bg-red-500/5" : "border-emerald-500/20 bg-emerald-500/5"
            )}>
              <div className={cn("w-2 h-2 rounded-full animate-pulse", isLive ? "bg-red-500 shadow-[0_0_10px_red]" : "bg-emerald-500")} />
              <span className={cn("text-[9px] font-black uppercase tracking-[0.4em]", isLive ? "text-red-500" : "text-emerald-500")}>
                {isLive ? `LIVE FEED • MINUTO ${match.minute}'` : 'PRÓXIMO ENCUENTRO • PRE-MATCH'}
              </span>
            </div>
          </div>

          {/* Teams Display */}
          <div className="grid grid-cols-1 md:grid-cols-11 items-center gap-8 md:gap-4 mb-16">
             <div className="md:col-span-4 text-center md:text-right space-y-4">
                <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">LOCAL</div>
                <h2 className="text-5xl md:text-8xl font-black font-bebas text-white uppercase tracking-tight leading-none">
                  {match.home_team.name}
                </h2>
             </div>

             <div className="md:col-span-3 flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="text-7xl md:text-9xl font-black font-bebas text-emerald-500/10 italic">VS</div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl md:text-6xl font-black font-bebas text-white drop-shadow-2xl">
                      {isLive || match.status === 'finished' ? `${match.score_home} - ${match.score_away}` : '00:00'}
                    </span>
                  </div>
                </div>
             </div>

             <div className="md:col-span-4 text-center md:text-left space-y-4">
                <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">VISITANTE</div>
                <h2 className="text-5xl md:text-8xl font-black font-bebas text-white uppercase tracking-tight leading-none">
                  {match.away_team.name}
                </h2>
             </div>
          </div>

          {/* Match Metadata */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 border-t border-white/5 pt-8">
            <div className="flex items-center gap-3">
              <Trophy className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">{match.competition.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">{match.venue || "ESTADIO OLÍMPICO"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">
                {format(new Date(match.scheduled_at), "d MMMM yyyy", { locale: es })}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 🧠 ANALYSIS SEGMENT - WHITE ELITE */}
      <section className="relative py-20 bg-white overflow-visible">
        <div className="absolute inset-0 oz-grid opacity-[0.03] pointer-events-none" />
        <div className="container max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            <div className="lg:col-span-8 space-y-10">
              <div className="flex items-center justify-between border-b border-slate-100 pb-6">
                <SectionTitle 
                  icon={Brain} 
                  title="ANÁLISIS" 
                  highlight="PREDICTIVO" 
                  className="mb-0" 
                  variant="light"
                />
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] hidden md:block">
                  PROCESAMIENTO POR REDES NEURONALES ALPHA v4.0
                </div>
              </div>

              {prediction ? (
                <div className="elite-card-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                  <PredictionCard prediction={prediction} />
                </div>
              ) : (
                <div className="p-16 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem]">
                   <Zap className="w-12 h-12 text-slate-200 mx-auto mb-6" />
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PROCESANDO SEÑALES DE MERCADO...</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="group p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4 hover:border-emerald-500/30 transition-all duration-300">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                          <BarChart3 className="w-5 h-5 text-emerald-600" />
                       </div>
                       <h4 className="text-lg font-bebas font-black text-slate-950 uppercase tracking-wider">ESTADÍSTICAS CLAVE</h4>
                    </div>
                    <p className="text-xs font-bold text-slate-500 leading-relaxed uppercase tracking-wider">
                      BASADO EN LOS ÚLTIMOS 10 ENCUENTROS, LA PROBABILIDAD DE OVER 2.5 GOLES ES DEL 68%.
                    </p>
                 </div>
                 <div className="group p-8 bg-slate-950 rounded-[2rem] text-white space-y-4 hover:ring-2 hover:ring-emerald-500/20 transition-all duration-300">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-white/5 rounded-xl group-hover:scale-110 transition-transform">
                          <Users className="w-5 h-5 text-emerald-500" />
                       </div>
                       <h4 className="text-lg font-bebas font-black text-white uppercase tracking-wider">H2H HISTÓRICO</h4>
                    </div>
                    <p className="text-xs font-bold text-white/60 leading-relaxed uppercase tracking-wider">
                      {match.home_team.name} HA GANADO 4 DE LOS ÚLTIMOS 5 ENFRENTAMIENTOS DIRECTOS.
                    </p>
                 </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-8">
              <div className="bg-slate-950 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <OzmarIcon name="prediction" size={120} stroke="#fff" />
                 </div>
                 <div className="relative z-10 space-y-8">
                    <div className="space-y-2">
                       <h4 className="text-3xl font-bebas font-black text-white uppercase tracking-widest">¿TIENES UN <span className="text-emerald-500">PRESENTIMIENTO?</span></h4>
                       <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] leading-relaxed">
                         DEMUESTRA TU CAPACIDAD DE ANÁLISIS EN NUESTRA QUINIELA ÉLITE Y ESCALA EN EL RANKING GLOBAL.
                       </p>
                    </div>
                    
                    <Link 
                       href="/quiniela"
                       className="flex items-center justify-center gap-4 w-full bg-emerald-500 text-slate-950 font-black text-[11px] uppercase tracking-[0.3em] py-5 rounded-2xl hover:bg-white transition-all shadow-xl shadow-emerald-500/20"
                    >
                       CREAR PREDICCIÓN <ArrowUpRight size={18} />
                    </Link>
                 </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 🛡️ DISCLAIMER SEGMENT - DARK ELITE */}
      <section className="bg-slate-950 py-12 border-t border-white/5">
        <div className="container max-w-7xl mx-auto px-6 text-center">
           <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.5em] leading-loose">
             OZMAR SPORT • ANÁLISIS DE DATOS DE ALTO RENDIMIENTO <br/>
             NO ENTREGAMOS PREMIOS NI GESTIONAMOS APUESTAS
           </p>
        </div>
      </section>
    </main>
  );
}

