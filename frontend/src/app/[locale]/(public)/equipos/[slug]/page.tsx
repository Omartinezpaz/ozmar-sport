import { notFound } from "next/navigation";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { teamsApi, seoApi } from "@/lib/api";
import { Team, Player, Match } from "@/lib/types";
import { Users, Calendar, Shield, MapPin, Trophy } from "lucide-react";
import { mapSeoPackageToMetadata, getJsonLdScript, generateTeamSchema } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { Metadata } from "next";
import { SectionTitle } from "@/components/public/SectionTitle";
import { PlayerCard } from "@/components/public/PlayerCard";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PageProps {
  params: { slug: string; locale: string };
}

type TeamPageData = {
  team: Team;
  squad: Player[];
  matches: Match[];
};

type StatRow = { label: string; value: string | number };

// ─── Lógica de Datos ─────────────────────────────────────────────────────────

async function getTeamData(slug: string): Promise<TeamPageData | null> {
  try {
    let team: Team | null = null;
    
    // Intentar obtener por ID si el slug es numérico
    if (!isNaN(Number(slug))) {
      team = await teamsApi.getById(slug);
    } else {
      // Si no es numérico, buscar por nombre (slug)
      const results = await teamsApi.search(slug);
      if (results && results.length > 0) {
        team = results[0];
      }
    }

    if (!team) return null;

    // Obtener plantilla
    const squad = await teamsApi.getSquad(team.id);
    
    return {
      team,
      squad: squad || [],
      matches: [] // Placeholder hasta tener endpoint de partidos por equipo
    };
  } catch (error) {
    console.error("Error in getTeamData:", error);
    return null;
  }
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    // Necesitamos el ID para el SEO override opcional, buscamos el equipo primero
    const data = await getTeamData(params.slug);
    
    const seoPackage = await seoApi.getMetadata(`/equipos/${params.slug}`, params.locale, data?.team?.id);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[TeamPage] SEO Error:", error);
    // Fallback manual
    const data = await getTeamData(params.slug);
    if (!data?.team) return { title: "Equipo no encontrado" };
    
    const team = data.team;
    return {
      title: `${team.name} — Plantilla y Estadísticas | Ozmar Sport`,
      description: `Detalles, plantilla y próximos partidos de ${team.name}. Análisis de datos Elite.`,
    };
  }
}

// ─── Página Principal ────────────────────────────────────────────────────────

export default async function TeamPage({ params }: PageProps) {
  const { slug, locale } = params;
  
  const [data, seoPackage] = await Promise.all([
    getTeamData(slug),
    seoApi.getMetadata(`/equipos/${slug}`, locale).catch(() => null)
  ]);

  if (!data?.team) notFound();

  const { team, squad } = data;
  
  // Usar JSON-LD del paquete SEO si está disponible, si no, generarlo localmente
  const jsonLd = seoPackage?.json_ld || [generateTeamSchema(team)];

  const STAT_ROWS: StatRow[] = [
    { label: "Elo Rating", value: team.elo_rating || "---" },
    { label: "Fundación", value: team.founded_year || "---" },
    { label: "País", value: team.country?.name || "Internacional" },
  ];

  return (
    <main className="min-h-screen bg-white font-barlow selection:bg-emerald-500 selection:text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      
      {/* 🛡️ HERO SECTION - DARK ELITE */}
      <section className="bg-slate-950 pt-[120px] pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 oz-grid opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        
        <div className="container max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-center p-6 backdrop-blur-xl relative">
               {team.logo_url ? (
                  <ResilientImage 
                    src={team.logo_url} 
                    alt={team.name} 
                    width={120} 
                    height={120} 
                    className="object-contain"
                    priority
                  />
               ) : (
                 <Shield size={64} className="text-emerald-500" />
               )}
            </div>
            
            <div className="text-center md:text-left space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black tracking-widest uppercase">
                {team.country?.name || "Internacional"} • {team.founded_year || "---"}
              </div>
              <h1 className="text-6xl md:text-8xl font-black font-bebas text-white uppercase tracking-tighter leading-none">
                {team.name}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                 <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                    <MapPin size={14} className="text-emerald-500" />
                    {team.stadium || "Estadio Principal"}
                 </div>
                 <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                    <Trophy size={14} className="text-emerald-500" />
                    Elo: {team.elo_rating}
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 📊 CONTENT SECTION - WHITE ELITE */}
      <section className="py-16 px-6 bg-white">
        <div className="container max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Squad List */}
            <div className="lg:col-span-8 space-y-8">
              <SectionTitle icon={Users} title="Plantilla" highlight="Actual" />
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {squad.length > 0 ? (
                  squad.map((player) => (
                    <PlayerCard key={player.id} player={player} />
                  ))
                ) : (
                  <div className="col-span-full p-16 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No hay información de jugadores disponible</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar / Stats */}
            <div className="lg:col-span-4 space-y-8">
              <SectionTitle icon={Calendar} title="Últimos" highlight="Eventos" />
              
              <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white space-y-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                   <Shield size={160} />
                </div>
                
                <div className="relative z-10">
                  <h4 className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <div className="w-1 h-3 bg-emerald-500 rounded-full" />
                    Resumen de Rendimiento
                  </h4>
                  
                  <div className="space-y-4">
                    {STAT_ROWS.map((row, idx) => (
                      <div key={idx} className="flex justify-between items-end border-b border-white/5 pb-2 hover:border-emerald-500/30 transition-colors">
                        <span className="text-slate-400 text-[10px] font-black uppercase tracking-tighter">{row.label}</span>
                        <span className="text-2xl font-black font-bebas text-white">{row.value}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-10 p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl backdrop-blur-sm">
                    <p className="text-[11px] text-emerald-400 font-bold uppercase leading-relaxed italic opacity-80">
                      {`"Nuestro motor IA está procesando los datos históricos de ${team.name} para generar proyecciones de alto rendimiento."`}
                    </p>
                  </div>
                </div>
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

