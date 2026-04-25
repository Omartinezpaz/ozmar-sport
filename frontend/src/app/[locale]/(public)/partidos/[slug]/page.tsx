import { notFound } from "next/navigation";
import { api, endpoints } from "@/lib/api";
import { MatchCard } from "@/components/matches/MatchCard";
import { PredictionCard } from "@/components/predictions/PredictionCard";
import { generateMatchJsonLd, generateSeo } from "@/lib/seo";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Trophy, MapPin, Users, BarChart3, Brain } from "lucide-react";

interface PageProps {
  params: { slug: string };
}

// Revalidar cada 60s para live data
export const revalidate = 60;

async function getMatchData(matchId: string) {
  try {
    const [matchRes, predictionRes] = await Promise.all([
      api.get(endpoints.matches.byId(Number(matchId))),
      api.get(endpoints.predictions.byMatch(Number(matchId))).catch(() => null),
    ]);
    
    return {
      match: matchRes.data.data,
      prediction: predictionRes?.data?.data,
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps) {
  // En producción usaríamos el slug para buscar. Por ahora simulamos con ID de la URL
  const data = await getMatchData(params.slug);
  if (!data?.match) return { title: "Partido no encontrado" };
  
  const { match, prediction } = data;
  const title = `${match.home_team.name} vs ${match.away_team.name} — Predicción IA`;
  const description = prediction?.ai_reasoning 
    ? prediction.ai_reasoning.slice(0, 160) 
    : `Análisis predictivo con IA para ${match.competition.name}`;
  
  return generateSeo({
    title,
    description,
    url: `/partidos/${params.slug}`,
    type: "website",
  }); 
}

export default async function MatchPage({ params }: PageProps) {
  const data = await getMatchData(params.slug);
  if (!data?.match) notFound();
  
  const { match, prediction } = data;
  const isLive = match.status === "live";
  
  const jsonLd = generateMatchJsonLd(match, prediction || undefined);
  
  return (
    <main className="min-h-screen pb-20 max-w-4xl mx-auto px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="py-8">
        <MatchCard match={match} />
        
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-card/50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="truncate">{match.competition.name}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="truncate">{match.venue || "Estadio"}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4 text-primary" />
            <span>{isLive ? "En vivo" : format(new Date(match.scheduled_at), "d MMM HH:mm", { locale: es })}</span>
          </div>
          {isLive && (
            <div className="flex items-center gap-2 text-red-500 font-bold">
              <span className="live-dot" />
              <span>Minuto {match.minute}&apos;</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {prediction && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Análisis Táctico IA</h2>
              </div>
              <PredictionCard prediction={prediction} />
            </section>
          )}
          
          <section className="glass p-6 rounded-xl">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h3 className="font-bold">Estadísticas Clave</h3>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Basado en los últimos 5 partidos, {match.home_team.name} tiene un xG (Goles Esperados) de 1.8 jugando en casa.
              </p>
              {/* Aquí irían gráficos de posesión/tiros realas de la API */}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="glass p-5 rounded-xl border-primary/20">
            <h3 className="font-bold mb-3">¿Te gusta este pronóstico?</h3>
            <p className="text-sm text-muted-foreground mb-4">Pruébalo en nuestra quiniela y gana puntos.</p>
            <button className="w-full py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition">
              Crear Quiniela →
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
