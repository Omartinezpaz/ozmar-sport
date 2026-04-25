'use client';

import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy, Users, Clock, Activity, Terminal, Shield, Cpu, Zap, Box, Hash, LayoutGrid, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const STATUS_CONFIG: Record<string, { label: string, color: string, shadow: string, icon: any, accent: string }> = {
  open: { 
    label: 'SYSTEM_OPEN', 
    color: 'bg-emerald-500 text-white', 
    shadow: 'shadow-[4px_4px_0px_0px_#064e3b]',
    icon: Zap,
    accent: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-500'
  },
  live: { 
    label: 'OP_ACTIVE', 
    color: 'bg-blue-600 text-white', 
    shadow: 'shadow-[4px_4px_0px_0px_#1e3a8a]',
    icon: Activity,
    accent: 'border-blue-500/20 bg-blue-500/5 text-blue-500'
  },
  settled: { 
    label: 'ARCHIVED', 
    color: 'bg-slate-500 text-white', 
    shadow: 'shadow-[4px_4px_0px_0px_#334155]',
    icon: Shield,
    accent: 'border-slate-500/20 bg-slate-500/5 text-slate-500'
  }
};

export default function QuinielaActivityTable({ entries }: { entries: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <div className="relative group">
      {/* Decorative Outer Shadow Effect */}
      <div className="absolute -inset-1 bg-primary/10 blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
      
      <div className="relative elite-card-brutalist !p-0 border-[8px] shadow-[15px_15px_0px_0px_#1D9E75] overflow-hidden bg-white dark:bg-slate-950/60">
        <div className="elite-scanline opacity-10" />
        <div className="elite-radar-bg absolute inset-0 opacity-15" />

        {/* Table Header / Console Title - High Fidelity */}
        <div className="bg-slate-950 dark:bg-slate-900 px-10 py-10 border-b-[8px] border-slate-950 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-primary/20 border-4 border-primary/30 relative">
              <Terminal size={28} className="text-primary" />
              <div className="absolute -top-2 -right-2 w-3 h-3 bg-primary animate-pulse" />
            </div>
            <div className="flex flex-col">
              <h2 className="elite-heading text-4xl text-white tracking-[0.2em] leading-none">QUINIELA_ACTIVITY_LOG</h2>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                  <span className="text-[10px] font-mono text-primary uppercase tracking-[0.4em] font-black">STATUS: MONITORING_ACTIVE</span>
                </div>
                <div className="w-1 h-1 bg-primary/30 rounded-full" />
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">
                  NODE_ID: 0x{mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-10">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">LOG_ENTRIES</span>
              <span className="elite-heading text-4xl text-primary leading-none font-black">{entries.length.toString().padStart(2, '0')}</span>
            </div>
            <div className="w-16 h-16 border-4 border-primary/20 flex items-center justify-center relative overflow-hidden group/radar">
              <div className="absolute inset-0 elite-radar-bg opacity-30 group-hover/radar:opacity-100 transition-opacity" />
              <div className="w-4 h-4 bg-primary rounded-full animate-ping" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Radio size={20} className="text-primary/40 group-hover/radar:text-primary transition-colors" />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-[1100px]">
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-white/[0.03] border-b-[6px] border-slate-950/10 dark:border-white/5 hover:bg-transparent">
                <TableHead className="py-10 px-10">
                  <div className="flex items-center gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <LayoutGrid size={16} />
                    </div>
                    IDENTIFIER / JORNADA
                  </div>
                </TableHead>
                <TableHead className="py-10">
                  <div className="flex items-center gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <Radio size={16} />
                    </div>
                    SYSTEM_STATUS
                  </div>
                </TableHead>
                <TableHead className="py-10 text-center border-x-4 border-slate-950/5 dark:border-white/[0.02]">
                  <div className="flex items-center justify-center gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <Zap size={16} />
                    </div>
                    SCORE_PTS
                  </div>
                </TableHead>
                <TableHead className="py-10 text-center">
                  <div className="flex items-center justify-center gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <Trophy size={16} />
                    </div>
                    ELITE_RANK
                  </div>
                </TableHead>
                <TableHead className="py-10 text-center border-l-4 border-slate-950/5 dark:border-white/[0.02]">
                  <div className="flex items-center justify-center gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <Users size={16} />
                    </div>
                    SYNC_NODES
                  </div>
                </TableHead>
                <TableHead className="py-10 text-right px-10">
                  <div className="flex items-center justify-end gap-4 elite-label text-foreground text-[11px]">
                    <div className="p-2.5 bg-slate-950 text-white dark:bg-primary/20 dark:text-primary border-4 border-slate-950">
                      <Clock size={16} />
                    </div>
                    TIMESTAMP
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y-[6px] divide-slate-950/5 dark:divide-white/[0.05]">
              <AnimatePresence mode="popLayout">
                {entries.map((entry, idx) => {
                  const status = STATUS_CONFIG[entry.status] || STATUS_CONFIG.open;
                  
                  return (
                    <motion.tr 
                      key={entry.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05, ease: "easeOut" }}
                      className="group/row hover:bg-primary/[0.04] transition-all border-l-[10px] border-transparent hover:border-primary cursor-default"
                    >
                      <TableCell className="py-12 px-10">
                        <div className="flex items-center gap-8">
                          <div className="relative group/id shrink-0">
                            <div className="relative flex flex-col items-center justify-center w-20 h-20 bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-[6px] border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75] group-hover/row:translate-x-1 group-hover/row:translate-y-1 group-hover/row:shadow-none transition-all">
                              <span className="text-[10px] font-mono leading-none mb-1 opacity-50 font-black tracking-widest">WK</span>
                              <span className="text-3xl elite-heading leading-none">{entry.season_week.toString().padStart(2, '0')}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 min-w-0">
                            <div className="elite-heading text-4xl group-hover/row:text-primary group-hover/row:translate-x-4 transition-all leading-none truncate tracking-tight">
                              {entry.quiniela_name}
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[11px] font-mono bg-slate-100 dark:bg-white/5 px-3 py-1 border-[3px] border-slate-950/10 dark:border-white/10 text-muted-foreground font-black">
                                ID_{entry.id.toString().substring(0, 8).toUpperCase()}
                              </span>
                              <div className="w-2 h-2 bg-primary/30 rounded-full" />
                              <span className="elite-label text-[11px] opacity-60 tracking-[0.4em] font-black uppercase">SECTOR_SIGMA_01</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-12">
                        <div className="inline-flex flex-col items-center gap-3">
                          <Badge className={cn(
                            "rounded-none border-[4px] border-slate-950 dark:border-slate-800 px-6 py-3 elite-heading text-sm tracking-[0.3em] uppercase transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)]",
                            status.color,
                            status.shadow
                          )}>
                            {status.label}
                          </Badge>
                          <div className={cn(
                            "text-[9px] font-black px-3 py-1 tracking-[0.3em] uppercase border-2",
                            status.accent
                          )}>
                            {entry.status === 'live' ? 'LIVE_STREAM_ACTIVE' : 'ARCHIVE_STABLE'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-12 text-center border-x-4 border-slate-950/5 dark:border-white/[0.02]">
                        <div className="relative inline-block group/score">
                          <div className="absolute -inset-6 bg-primary/10 scale-0 group-hover/row:scale-100 transition-transform blur-2xl rounded-full" />
                          <span className="text-6xl elite-heading text-primary group-hover/row:scale-110 inline-block transition-transform duration-300 relative z-10 font-black">
                            {entry.points}
                          </span>
                          <div className="absolute -top-2 -right-8 text-[12px] font-mono text-primary/40 font-black">PTS</div>
                        </div>
                      </TableCell>
                      <TableCell className="py-12 text-center">
                        {entry.rank ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="p-3 bg-amber-500/10 border-4 border-amber-500/30 relative shadow-[4px_4px_0px_0px_rgba(245,158,11,0.1)]">
                              <Trophy size={24} className="text-amber-500 fill-amber-500/10" />
                              <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-amber-500 animate-pulse" />
                            </div>
                            <span className="elite-heading text-3xl text-amber-500 font-black tracking-tighter">#{entry.rank}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 opacity-20">
                            <div className="w-12 h-12 border-4 border-dashed border-slate-400/30 flex items-center justify-center">
                              <span className="text-sm font-mono font-black">NULL</span>
                            </div>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-12 text-center border-l-4 border-slate-950/5 dark:border-white/[0.02]">
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex items-center gap-4 px-6 py-3 bg-slate-100 dark:bg-white/5 border-[3px] border-slate-950/10 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                            <Users size={20} className="text-muted-foreground/40" />
                            <span className="elite-heading text-3xl text-foreground/80 font-black">{entry.total_participants}</span>
                          </div>
                          <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">ACTIVE_NODES</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-12 text-right px-10">
                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-4 elite-label text-[11px] text-foreground/80 bg-slate-50 dark:bg-white/5 px-5 py-3 border-[3px] border-slate-950/5">
                            <Clock size={16} className="text-primary" />
                            {mounted ? new Date(entry.end_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: '2-digit' }).toUpperCase() : '--/---/--'}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[9px] font-black text-primary/40 uppercase tracking-[0.5em]">SYNC_COMPLETE</span>
                            <div className="w-2 h-2 bg-primary animate-pulse" />
                          </div>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>

        {/* Table Footer - High Fidelity Hardware Accent */}
        <div className="bg-slate-950 dark:bg-slate-900 py-6 px-10 border-t-[8px] border-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-4">
              <div className="w-3 h-3 bg-primary rounded-full animate-pulse shadow-[0_0_10px_#1D9E75]" />
              <span className="text-[10px] font-mono text-white/50 uppercase tracking-[0.5em] font-black">ACTIVITY_STREAM_STABLE</span>
            </div>
            <div className="hidden lg:flex items-center gap-4">
              <Hash size={12} className="text-primary/60" />
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-[0.4em]">
                LOG_ID: {mounted ? Math.random().toString(36).substring(7).toUpperCase() : '----'} // SESSION_0X{mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex gap-3">
              {[1, 2, 3, 4].map(i => <div key={i} className="w-2 h-2 bg-primary/20" />)}
            </div>
            <span className="text-[10px] font-mono text-white/20 uppercase tracking-[1.5em] font-black">SYSTEM_LOG_v3.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
