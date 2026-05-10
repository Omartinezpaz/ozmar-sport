'use client';

import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy, Users, Clock, Activity, Zap, Shield, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useT, useLocale } from '@/hooks/useTranslations';
import { useHydration } from '@/hooks/useHydration';

const getStatusConfig = (t: any) => ({
  open: { 
    label: t('quiniela_activity.status.open'), 
    color: 'bg-primary/10 text-primary border-primary/20', 
    icon: Zap,
    accent: 'text-primary'
  },
  live: { 
    label: t('quiniela_activity.status.live'), 
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20', 
    icon: Activity,
    accent: 'text-blue-500'
  },
  settled: { 
    label: t('quiniela_activity.status.settled'), 
    color: 'bg-muted text-muted-foreground border-border', 
    icon: Shield,
    accent: 'text-muted-foreground'
  }
});

export default function QuinielaActivityTable({ entries }: { entries: any[] }) {
  const t = useT('dashboard');
  const { locale } = useLocale();
  const mounted = useHydration();
  const STATUS_CONFIG = getStatusConfig(t);

  if (!mounted) return (
    <div className="bg-card border border-border rounded-[3rem] p-12 animate-pulse">
       <div className="h-20 bg-muted rounded-2xl mb-10" />
       <div className="h-64 bg-muted rounded-2xl" />
    </div>
  );

  return (
    <div className="bg-card border border-border rounded-[3rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700">
      {/* 🚀 Header Panel (Zen Elite) */}
      <div className="bg-card px-12 py-10 border-b border-border flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-foreground rounded-[1.5rem] flex items-center justify-center text-primary shadow-xl shadow-background/5 group">
            <Activity size={28} className="group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-4xl text-foreground tracking-tight uppercase leading-none">{t('quiniela_activity.title')}</h2>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('quiniela_activity.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <div className="text-right">
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{t('quiniela_activity.active_entries')}</div>
            <div className="font-display text-5xl text-primary leading-none font-black">{entries.length.toString().padStart(2, '0')}</div>
          </div>
          <div className="w-px h-16 bg-border hidden md:block" />
          <div className="hidden md:flex flex-col items-end gap-2">
             <div className="px-4 py-1.5 bg-muted border border-border rounded-full flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('quiniela_activity.network_status')}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-[1100px]">
          <TableHeader>
            <TableRow className="bg-muted/50 border-b border-border hover:bg-transparent">
              <TableHead className="py-8 px-12 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('quiniela_activity.table.id_league')}</TableHead>
              <TableHead className="py-8 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] text-center">{t('quiniela_activity.table.status')}</TableHead>
              <TableHead className="py-8 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] text-center">{t('quiniela_activity.table.points')}</TableHead>
              <TableHead className="py-8 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] text-center">{t('quiniela_activity.table.rank')}</TableHead>
              <TableHead className="py-8 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] text-right px-12">{t('quiniela_activity.table.sync')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            <AnimatePresence mode="popLayout">
              {entries.map((entry, idx) => {
                const status = STATUS_CONFIG[entry.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.open;
                
                return (
                  <motion.tr 
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover:bg-muted/80 transition-all duration-300 group"
                  >
                    <TableCell className="py-10 px-12">
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-16 bg-foreground text-background rounded-2xl flex flex-col items-center justify-center shadow-xl shadow-background/5 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                          <span className="text-[9px] font-black leading-none mb-1 opacity-50 uppercase tracking-widest">{t('quiniela_activity.table.week_short')}</span>
                          <span className="text-3xl font-display font-black leading-none">{entry.season_week}</span>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="text-3xl font-display font-black text-foreground tracking-tight uppercase group-hover:text-primary transition-colors duration-500">
                            {entry.quiniela_name}
                          </div>
                          <span className="text-[10px] font-black text-muted-foreground opacity-70 uppercase tracking-[0.3em] font-mono">
                            ID_{entry.id.toString().substring(0, 8).toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell className="py-10 text-center">
                      <Badge className={cn(
                        "rounded-xl px-6 py-2.5 text-[10px] font-black tracking-widest border uppercase transition-all duration-500",
                        status.color
                      )}>
                        {status.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-10 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-5xl font-display font-black text-primary leading-none">{entry.points}</span>
                         <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">{t('quiniela_activity.points_ia')}</span>
                      </div>
                    </TableCell>

                    <TableCell className="py-10 text-center">
                      {entry.rank ? (
                        <div className="inline-flex items-center justify-center gap-3 text-foreground bg-muted border border-border px-6 py-3 rounded-2xl">
                          <Trophy size={18} className="text-amber-500" />
                          <span className="font-display text-3xl font-black">#{entry.rank}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground/30 font-display text-4xl font-black">---</span>
                      )}
                    </TableCell>

                    <TableCell className="py-10 text-right px-12">
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-3 text-foreground font-black text-sm uppercase tracking-widest">
                          <Clock size={16} className="text-primary" />
                           {new Date(entry.end_date).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: '2-digit' }).toUpperCase()}
                        </div>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-2">
                            {t('quiniela_activity.sync_active')} <ArrowUpRight size={12} className="text-primary" />
                        </span>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
