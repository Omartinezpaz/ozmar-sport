"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { statsApi } from "@/lib/api";
import { QueryKeys, TrackRecordEntry } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ShieldCheck, TrendingUp, Target, Flame, BarChart3, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

export function TrackRecordClient() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: QueryKeys.stats.detailed(90),
    queryFn: () => statsApi.getDetailed(90),
  });

  if (!mounted || isLoading) return <TrackRecordSkeleton />;

  const res = data;
  if (!res) return (
    <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground font-bold">
      No hay datos históricos suficientes para mostrar la auditoría.
    </div>
  );

  const { summary, chart_data } = res;

  return (
    <main className="min-h-screen bg-slate-950 text-white font-barlow selection:bg-emerald-500 selection:text-slate-950 pb-32 overflow-x-hidden relative pt-[120px] md:pt-[140px]">
      
      {/* Background System */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-oz-grid opacity-20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.05),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        {/* 🛡️ Header Hero - ESPACIO OSCURO */}
        <section className="pb-12 px-6">
          <div className="max-w-[1400px] mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-ozmar-surface border border-white/5 rounded-full shadow-lg shadow-black/50">
               <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Auditoría Verificada por Algoritmos IA</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl lg:text-[8rem] font-black font-bebas leading-[0.85] tracking-tighter uppercase text-white">
              TRANSPARENCIA <span className="text-primary italic">TOTAL</span>
            </h1>

            <p className="text-ozmar-muted font-medium text-xl lg:text-3xl max-w-3xl mx-auto leading-relaxed">
              Aquí puedes auditar cada predicción generada por nuestro motor de IA. 
              Sin trucos, sin borrar picks fallidos. <span className="text-white font-bold">Los datos hablan por sí mismos.</span>
            </p>
          </div>
        </section>

        {/* 📊 Bento Grid Stats - ESPACIO BLANCO */}
        <section className="bg-white py-16 border-y border-slate-200">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
              <StatCard 
                title="ROI 90d" 
                value={`${summary.roi}%`} 
                icon={<TrendingUp className="w-6 h-6 text-emerald-600" />} 
                description="Retorno sobre inversión"
              />
              <StatCard 
                title="Win Rate" 
                value={`${summary.win_rate}%`} 
                icon={<Target className="w-6 h-6 text-emerald-600" />} 
                description="Efectividad en picks 1X2"
              />
              <StatCard 
                title="Racha Actual" 
                value={`${summary.current_streak}W`} 
                icon={<Flame className="w-6 h-6 text-orange-500" />} 
                description="Aciertos consecutivos"
              />
              <StatCard 
                title="Avg EV" 
                value={`+${summary.avg_ev}%`} 
                icon={<BarChart3 className="w-6 h-6 text-blue-600" />} 
                description="Valor extra vs mercado"
              />
            </div>
          </div>
        </section>

        {/* 📈 ROI Chart & Records - ESPACIO OSCURO */}
        <section className="py-20 px-6">
          <div className="max-w-[1400px] mx-auto space-y-20">
            
            {/* ROI Chart */}
            <div className="card-base bg-slate-900/60 !p-0 overflow-hidden shadow-2xl shadow-black/50 border-white/5 rounded-[3rem]">
              <div className="p-10 border-b border-white/5 bg-white/[0.02]">
                <h2 className="text-4xl font-black font-bebas tracking-tight uppercase text-white">Curva de ROI Acumulado</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-ozmar-subtle mt-2">Evolución porcentual (Stake plano: 1 ud/pick)</p>
              </div>
              <div className="h-[400px] md:h-[500px] w-full p-10">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chart_data}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#ffffff20" 
                      fontSize={10} 
                      tickFormatter={(val) => val.split('-').slice(1).join('/')}
                    />
                    <YAxis stroke="#ffffff20" fontSize={10} unit="%" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '16px', fontSize: '12px', color: '#fff' }}
                      labelStyle={{ color: '#10b981', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                      itemStyle={{ fontWeight: '900', color: '#fff' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="cumulative_roi" 
                      name="ROI Acumulado"
                      stroke="#10b981" 
                      strokeWidth={4} 
                      dot={{ r: 0 }} 
                      activeDot={{ r: 8, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                      animationDuration={2500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Audit Table */}
            <div className="space-y-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
                <div className="space-y-3">
                  <h2 className="text-6xl font-black font-bebas uppercase tracking-tight text-white">Registro de <span className="text-primary italic">Auditoría</span></h2>
                  <p className="text-ozmar-subtle font-black uppercase tracking-[0.3em] text-xs">Últimos Picks Liquidados</p>
                </div>
                <Button variant="outline" className="h-16 px-10 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 text-white font-black font-bebas tracking-widest text-xl">
                  EXPORTAR DATOS (CSV)
                </Button>
              </div>
              
              <div className="card-base bg-slate-900/60 overflow-hidden shadow-2xl shadow-black/50 border-white/5 !p-0 rounded-[3rem]">
                <Table>
                  <TableHeader className="bg-white/[0.02] border-b border-white/5">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="h-20 px-8 uppercase text-[10px] font-black tracking-widest text-ozmar-subtle">Fecha</TableHead>
                      <TableHead className="h-20 px-8 uppercase text-[10px] font-black tracking-widest text-ozmar-subtle">Pick IA</TableHead>
                      <TableHead className="h-20 px-8 uppercase text-[10px] font-black tracking-widest text-ozmar-subtle">Cuota</TableHead>
                      <TableHead className="h-20 px-8 uppercase text-[10px] font-black tracking-widest text-ozmar-subtle">Marcador</TableHead>
                      <TableHead className="h-20 px-8 text-right uppercase text-[10px] font-black tracking-widest text-ozmar-subtle">Unidades P&L</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.recent_records.map((record: TrackRecordEntry, i: number) => (
                      <TableRow key={i} className="h-24 hover:bg-white/[0.02] transition-colors border-white/5">
                        <TableCell className="px-8 text-sm font-bold text-ozmar-subtle">
                          {format(new Date(record.date), "dd MMM HH:mm", { locale: es })}
                        </TableCell>
                        <TableCell className="px-8 font-black text-sm italic tracking-tighter">
                          <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider">
                            {record.pick}
                          </span>
                        </TableCell>
                        <TableCell className="px-8 font-mono text-lg font-black tracking-tighter text-white">{record.odds.toFixed(2)}</TableCell>
                        <TableCell className="px-8 font-black text-lg text-white">{record.result}</TableCell>
                        <TableCell className={cn("px-8 text-right font-black tabular-nums font-mono text-2xl uppercase", record.pnl >= 0 ? "text-emerald-400" : "text-red-500")}>
                          {record.pnl > 0 ? `+${record.pnl}` : record.pnl}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              <div className="flex flex-col items-center gap-8 py-16 bg-white/[0.02] border border-white/5 rounded-[3rem] text-center px-8">
                <p className="text-xl text-ozmar-subtle font-bold max-w-2xl leading-relaxed">
                  Para ver el historial completo (<span className="text-white">+1,000 picks</span> históricos) y filtros avanzados por liga, activa tu cuenta <span className="text-primary italic">Expert</span>.
                </p>
                <div className="flex flex-col gap-6 items-center">
                  <Button size="lg" className="elite-button-primary h-20 px-16 text-2xl">
                    <Lock className="w-6 h-6 mr-4" />
                    ACCESO FULL TRACK RECORD
                  </Button>
                  <p className="text-[10px] text-slate-500 font-black tracking-[0.3em] uppercase max-w-xl leading-loose">
                    Ozmar Sport no gestiona apuestas ni entrega premios. 
                    <span className="text-emerald-500"> Datos auditados 100% informativos.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description: string;
}

function StatCard({ title, value, icon, description }: StatCardProps) {
  return (
    <div className="bg-white border border-slate-200 shadow-xl shadow-slate-200/50 rounded-[2.5rem] p-8 flex flex-col justify-between min-h-[200px] group relative overflow-hidden transition-all duration-500 hover:border-emerald-200">
      <div className="absolute -top-12 -right-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity group-hover:rotate-12 duration-700 pointer-events-none text-emerald-600">
        {icon}
      </div>
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 shadow-inner group-hover:bg-emerald-100 transition-all duration-500">
          <div className="text-emerald-600 group-hover:scale-110 transition-transform duration-500">
            {icon}
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-10">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">{title}</p>
        <div className="flex items-end justify-between gap-4">
           <h3 className="text-5xl font-black font-bebas leading-none text-slate-900 group-hover:text-emerald-600 transition-colors duration-500 tracking-tight">{value}</h3>
        </div>
        <p className="mt-4 text-[9px] text-slate-400 font-bold uppercase tracking-wider">{description}</p>
      </div>
      
      <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-br from-transparent to-emerald-500/[0.03] pointer-events-none" />
    </div>
  );
}

function TrackRecordSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-6 py-40 space-y-24">
      <div className="space-y-6 text-center">
        <Skeleton className="h-6 w-48 mx-auto rounded-full bg-white/5" />
        <Skeleton className="h-32 w-3/4 mx-auto rounded-2xl bg-white/5" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-[200px] rounded-[2.5rem] bg-white/5" />)}
      </div>
      <Skeleton className="h-[600px] w-full rounded-[3rem] bg-white/5" />
    </div>
  );
}
