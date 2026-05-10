import { notFound } from "next/navigation";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { competitionsApi, matchesApi, seoApi } from "@/lib/api";
import { Competition, Match, Standing } from "@/lib/types";
import { MatchCard } from "@/components/matches/MatchCard";
import { Trophy, Calendar, Table as TableIcon, Activity, Star } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mapSeoPackageToMetadata, getJsonLdScript, generateLeagueSchema } from "@/lib/seo";
import { SectionTitle } from "@/components/public/SectionTitle";
import { Metadata } from "next";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PageProps {
  params: { slug: string; locale: string };
}

type LeaguePageData = {
  competition: Competition;
  matches: Match[];
  standings: Standing[];
};

// ─── Lógica de Datos ─────────────────────────────────────────────────────────

async function getLeagueData(slug: string): Promise<LeaguePageData | null> {
  try {
    // Intentar obtener todas las competiciones para buscar por slug o ID
    const competitions = await competitionsApi.getAll();
    
    const competition = competitions.find(c => 
      c.slug === slug || 
      c.id.toString() === slug
    );

    if (!competition) return null;

    // Obtener partidos de la competición
    const matches = await matchesApi.getByCompetition(competition.id);
    
    let standings: Standing[] = [];
    if (competition.current_season) {
      try {
        standings = await competitionsApi.getStandings(competition.current_season.id);
      } catch (err) {
        console.error("Error fetching standings:", err);
      }
    }

    return {
      competition,
      matches: matches || [],
      standings
    };
  } catch (error) {
    console.error("Error in getLeagueData:", error);
    return null;
  }
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    // Necesitamos el ID para el SEO override opcional, buscamos la competición primero
    const competitions = await competitionsApi.getAll();
    const competition = competitions.find(c => c.slug === params.slug || c.id.toString() === params.slug);
    
    const seoPackage = await seoApi.getMetadata(`/ligas/${params.slug}`, params.locale, competition?.id);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[LeaguePage] SEO Error:", error);
    // Fallback manual
    const data = await getLeagueData(params.slug);
    if (!data?.competition) return { title: "Liga no encontrada" };
    
    const competition = data.competition;
    return {
      title: `${competition.name} — Estadísticas e IA | Ozmar Sport`,
      description: `Resultados, tabla de posiciones y predicciones IA para ${competition.name}.`,
    };
  }
}

// ─── Página Principal ────────────────────────────────────────────────────────

export default async function LeaguePage({ params }: PageProps) {
  const { slug, locale } = params;
  
  const [data, seoPackage] = await Promise.all([
    getLeagueData(slug),
    seoApi.getMetadata(`/ligas/${slug}`, locale).catch(() => null)
  ]);

  if (!data?.competition) notFound();

  const { competition, matches, standings } = data;
  
  // Usar JSON-LD del paquete SEO si está disponible, si no, generarlo localmente
  const jsonLd = seoPackage?.json_ld || [generateLeagueSchema(competition)];

  return (
    <main className="min-h-screen bg-white font-barlow selection:bg-emerald-500 selection:text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      
      {/* 🏟️ HERO SECTION - DARK ELITE */}
      <section className="bg-slate-950 pt-[120px] pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 oz-grid opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        
        <div className="container max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-center p-6 backdrop-blur-xl relative">
               {competition.logo_url ? (
                  <ResilientImage 
                    src={competition.logo_url} 
                    alt={competition.name} 
                    width={120} 
                    height={120} 
                    className="object-contain"
                    priority
                  />
               ) : (
                 <Trophy size={64} className="text-emerald-500" />
               )}
            </div>
            
            <div className="text-center md:text-left space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black tracking-widest uppercase">
                {competition.type} • {competition.country?.name || "Internacional"}
              </div>
              <h1 className="text-6xl md:text-8xl font-black font-bebas text-white uppercase tracking-tighter leading-none">
                {competition.name}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                 <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                    <Activity size={14} className="text-emerald-500" />
                    {competition.is_active ? "Temporada Activa" : "Finalizada"}
                 </div>
                 {competition.is_featured && (
                   <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs uppercase tracking-widest">
                      <Star size={14} fill="currentColor" />
                      Liga Premium
                   </div>
                 )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 📊 CONTENT SECTION - WHITE ELITE */}
      <section className="py-16 px-6 bg-white">
        <div className="container max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Standings Table */}
            <div className="lg:col-span-7 space-y-8">
              <SectionTitle icon={TableIcon} title="Tabla de" highlight="Posiciones" />
              
              {standings.length > 0 ? (
                <div className="border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200/50">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow>
                        <TableHead className="w-12 text-center font-black">#</TableHead>
                        <TableHead className="font-black">EQUIPO</TableHead>
                        <TableHead className="text-center font-black">PJ</TableHead>
                        <TableHead className="text-center font-black">G</TableHead>
                        <TableHead className="text-center font-black">E</TableHead>
                        <TableHead className="text-center font-black">P</TableHead>
                        <TableHead className="text-center font-black">PTS</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {standings.map((row) => (
                        <TableRow key={row.team.id} className="hover:bg-slate-50 transition-colors">
                          <TableCell className="text-center font-black font-bebas text-xl text-slate-400">{row.position}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="relative w-6 h-6">
                                <ResilientImage 
                                  src={row.team.logo_url || ""} 
                                  alt={row.team.name} 
                                  fill
                                  className="object-contain"
                                />
                              </div>
                              <span className="font-bold text-sm uppercase tracking-tight text-slate-900">{row.team.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-bold text-slate-600">{row.played}</TableCell>
                          <TableCell className="text-center font-bold text-slate-600">{row.won}</TableCell>
                          <TableCell className="text-center font-bold text-slate-600">{row.drawn}</TableCell>
                          <TableCell className="text-center font-bold text-slate-600">{row.lost}</TableCell>
                          <TableCell className="text-center font-black text-slate-950 text-lg bg-emerald-50/50">{row.points}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="p-16 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Información de tabla no disponible para esta competición</p>
                </div>
              )}
            </div>

            {/* Recent Matches */}
            <div className="lg:col-span-5 space-y-8">
              <SectionTitle icon={Calendar} title="Próximos" highlight="Encuentros" />
              
              <div className="space-y-4">
                {matches.length > 0 ? (
                  matches.slice(0, 6).map((match: Match) => (
                    <div key={match.id} className="group">
                      <MatchCard match={match} compact />
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No hay partidos programados</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🛡️ FOOTER SECTION - DARK ELITE */}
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

