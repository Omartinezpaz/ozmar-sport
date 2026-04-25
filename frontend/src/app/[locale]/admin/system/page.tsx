"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Activity, Server, Zap, RefreshCw, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn(
    "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1",
    status === "healthy" || status === "online" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
  )}>
    <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", status === "healthy" || status === "online" ? "bg-green-400" : "bg-red-400")} />
    {status}
  </span>
);

export default function AdminSystemPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: health, isLoading } = useQuery({
    queryKey: ["admin", "health", "celery"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/admin/health/celery");
      return data;
    },
    refetchInterval: 10000,
    enabled: mounted,
  });

  const triggerSync = useMutation({
    mutationFn: async (endpoint: string) => {
      return api.post("/api/v1/admin/health/trigger-sync", { endpoint });
    }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-2xl font-bold">Estado del Sistema</h1>
        <p className="text-muted-foreground text-sm">Monitoreo de infraestructura y workers en tiempo real.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="glass rounded-2xl p-6 border border-white/5 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-primary">
            <Server className="w-4 h-4" /> Colas Celery
          </h3>
          <div className="space-y-3">
            {health?.queues && Object.entries(health.queues).map(([name, stats]: [string, any]) => (
              <div key={name} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <span className="text-sm font-medium">{name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{stats.pending_tasks} tsk</span>
                  <StatusBadge status={stats.status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass rounded-2xl p-6 border border-white/5 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-warning">
            <Zap className="w-4 h-4" /> Workers Activos
          </h3>
          <div className="space-y-3">
            {health?.workers.map((w: any) => (
              <div key={w.name} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <span className="text-sm font-medium truncate max-w-[120px]">{w.name}</span>
                <StatusBadge status={w.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="glass rounded-2xl p-6 border border-white/5 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-success">
            <RefreshCw className="w-4 h-4" /> Acciones Manuales
          </h3>
          <div className="space-y-2">
            <button 
              onClick={() => triggerSync.mutate("live-scores")}
              className="w-full text-left px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold rounded-lg transition-all"
            >
              🔄 Forzar Sincronización Marcadores
            </button>
            <button 
              onClick={() => triggerSync.mutate("quinielas")}
              className="w-full text-left px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-lg transition-all"
            >
              🎯 Procesar Quinielas Pendientes
            </button>
          </div>
        </section>
      </div>

      <div className="glass rounded-2xl p-8 border border-white/5">
        <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-danger" /> Registro de Errores Recientes
        </h3>
        <div className="bg-black/40 rounded-xl p-4 font-mono text-[11px] text-muted-foreground overflow-x-auto">
          <div className="text-green-400 mb-1">[INFO] 2026-04-20 12:57:01 - Worker iniciado correctamente.</div>
          <div className="text-green-400 mb-1">[INFO] 2026-04-20 12:57:05 - Sync live scores completado (0.4s).</div>
          <div className="text-yellow-400 mb-1">[WARN] 2026-04-20 12:58:12 - API LiveScore respondió con latencia alta.</div>
        </div>
      </div>
    </div>
  );
}
