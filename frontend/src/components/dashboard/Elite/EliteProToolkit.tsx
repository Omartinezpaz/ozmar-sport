import { Clock, Swords, Users } from 'lucide-react';
import { EliteToolLink } from '@/components/dashboard/Elite/EliteToolLink';

export function EliteProToolkit() {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between px-2">
        <h3 className="elite-label opacity-40 uppercase tracking-[0.4em]">Herramientas Elite</h3>
        <div className="h-px flex-1 ml-6 bg-slate-950/10 dark:bg-white/5" />
      </div>
      <div className="grid grid-cols-1 gap-6">
        {[
          { href: "/dashboard/analytics/h2h", icon: Swords, title: "Analizador H2H", sub: "Comparativa Profunda" },
          { href: "/dashboard/analytics", icon: Clock, title: "Modelo de Timing", sub: "Motor de Momentum" },
          { href: "/dashboard/analytics/players", icon: Users, title: "Impacto Jugadores", sub: "Análisis de Bajas" },
        ].map((tool, idx) => (
          <EliteToolLink key={idx} {...tool} index={idx} />
        ))}
      </div>
    </div>
  );
}
