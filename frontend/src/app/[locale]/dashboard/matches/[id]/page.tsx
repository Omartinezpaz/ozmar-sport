'use client';

import { useParams } from 'next/navigation';
import { useMatchData } from '@/hooks/useMatchData';
import { 
  MatchHeader, 
  PoissonDistribution, 
  AINarrative, 
  QuickBetPanel, 
  MatchTimeline,
  H2HSnapshot
} from '@/components/match';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Clock, History, Target, ShieldAlert } from 'lucide-react';

export default function MatchDetailPage() {
  const params = useParams();
  const matchId = parseInt(params.id as string);
  
  const { match, prediction, homeTiming, h2h, isLoading, isError } = useMatchData(matchId);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <ShieldAlert size={64} className="text-red-500" />
        <h2 className="text-3xl font-black font-bebas text-white uppercase">Error al cargar el partido</h2>
        <p className="text-slate-500 max-w-xs">No pudimos recuperar la información del evento. Por favor intenta más tarde.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      
      {/* 🟢 Top Section: Header */}
      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-[3rem] bg-slate-900" />
      ) : (
        <MatchHeader match={match} />
      )}

      {/* 🟡 Middle Section: Insights & Betting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Column (Stats/Analysis) - 8 cols */}
        <div className="lg:col-span-8 space-y-10">
           
           {isLoading ? (
             <div className="space-y-6">
                <Skeleton className="h-64 w-full rounded-[2.5rem] bg-slate-900" />
                <Skeleton className="h-96 w-full rounded-[2.5rem] bg-slate-900" />
             </div>
           ) : (
             <>
               <AINarrative prediction={prediction} />
               
               <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="bg-slate-900/50 border border-white/5 p-1 rounded-2xl h-16 w-full justify-start gap-2 mb-8 overflow-x-auto">
                    <TabsTrigger value="overview" className="flex items-center gap-2 font-black font-bebas text-lg uppercase px-6 rounded-xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950">
                      <Target size={18} /> Resumen
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex items-center gap-2 font-black font-bebas text-lg uppercase px-6 rounded-xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950">
                      <History size={18} /> H2H & Forma
                    </TabsTrigger>
                    <TabsTrigger value="timeline" className="flex items-center gap-2 font-black font-bebas text-lg uppercase px-6 rounded-xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950">
                      <Clock size={18} /> Cronología
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                     <PoissonDistribution prediction={prediction} />
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Aquí podríamos poner mini-widgets de Goal Timing o Stats */}
                        <H2HSnapshot h2h={h2h} homeTeam={match?.home_team?.name} awayTeam={match?.away_team?.name} />
                        <div className="bg-slate-900 border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-center items-center text-center">
                           <ShieldAlert className="text-[#1D9E75] mb-4" size={32} />
                           <p className="text-white font-black font-bebas text-xl uppercase mb-2">Seguridad Defensiva</p>
                           <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                             {match?.home_team?.name} ha concedido el {homeTiming?.distribution?.find((d: any) => d.time_bucket === "76-90'")?.conceded_percentage}% de sus goles en los últimos 15'.
                           </p>
                        </div>
                     </div>
                  </TabsContent>

                  <TabsContent value="history" className="space-y-8">
                     <H2HSnapshot h2h={h2h} homeTeam={match?.home_team?.name} awayTeam={match?.away_team?.name} />
                     {/* Mas detalles H2H aquí */}
                  </TabsContent>

                  <TabsContent value="timeline" className="space-y-8">
                     <MatchTimeline events={match?.events || []} homeTeamId={match?.home_team?.id} />
                  </TabsContent>
               </Tabs>
             </>
           )}
        </div>

        {/* Right Column (Betting Panel) - 4 cols */}
        <div className="lg:col-span-4 sticky top-24">
           {isLoading ? (
             <Skeleton className="h-[600px] w-full rounded-[3rem] bg-slate-900" />
           ) : (
             <QuickBetPanel match={match} prediction={prediction} />
           )}
        </div>

      </div>

    </div>
  );
}
