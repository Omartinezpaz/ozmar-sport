"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Target, 
  BarChart3, 
  Settings, 
  Crown,
  LogOut,
  Zap,
  Wallet,
  Activity,
  ChevronRight,
  ShieldAlert,
  Terminal,
  Fingerprint,
  Radio,
  Box,
  Binary,
  Layers,
  ShieldCheck,
  Cpu,
  Lock,
  Wifi,
  Database,
  Server,
  Signal,
  Cpu as CpuIcon,
  Hash,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const navItems = [
  { 
    id: "01", 
    name: "RESUMEN", 
    href: "/dashboard", 
    icon: LayoutDashboard, 
    sector: "ALPHA-01", 
    desc: "CORE_SYSTEM",
    hotkey: "F1"
  },
  { 
    id: "02", 
    name: "PICKS_LIVE", 
    href: "/dashboard/picks", 
    icon: Target, 
    sector: "ALPHA-02", 
    desc: "SIGNAL_OPS",
    hotkey: "F2"
  },
  { 
    id: "03", 
    name: "VALUE_BETS", 
    href: "/dashboard/value-bets", 
    icon: BarChart3, 
    proRequired: true, 
    sector: "BETA-01", 
    desc: "MARKET_EDGE",
    hotkey: "F3"
  },
  { 
    id: "04", 
    name: "MI_QUINIELA", 
    href: "/dashboard/quiniela-tracker", 
    icon: Zap, 
    sector: "GAMMA-01", 
    desc: "USER_TRACK",
    hotkey: "F4"
  },
  { 
    id: "05", 
    name: "AUDITORÍA", 
    href: "/dashboard/profile", 
    icon: Activity, 
    sector: "SIGMA-01", 
    desc: "PERF_AUDIT",
    hotkey: "F5"
  },
  { 
    id: "06", 
    name: "BANKROLL", 
    href: "/dashboard/settings/bankroll", 
    icon: Wallet, 
    sector: "DELTA-01", 
    desc: "FIN_VAULT",
    hotkey: "F6"
  },
  { 
    id: "07", 
    name: "PROTOCOLS", 
    href: "/dashboard/settings", 
    icon: Settings, 
    sector: "SYSTEM", 
    desc: "CONFIG_OS",
    hotkey: "F7"
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [booting, setBooting] = useState(true);
  const [time, setTime] = useState<Date | null>(null);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    setTime(new Date());
    const timer = setTimeout(() => setBooting(false), 1200);
    const clock = setInterval(() => setTime(new Date()), 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, []);

  const isElite = user?.current_plan === "elite" || user?.current_plan === "premium";
  const isPro = user?.current_plan === "pro" || isElite;

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-50 h-screen w-85 flex flex-col transition-transform -translate-x-full lg:translate-x-0 overflow-hidden",
      "border-r-[10px] border-slate-950 bg-slate-50 dark:bg-slate-950 shadow-[40px_0px_80px_-20px_rgba(0,0,0,0.8)]"
    )}>
      {/* 📡 GLOBAL CRT & RADAR EFFECTS */}
      <div className="absolute inset-0 pointer-events-none z-[100] elite-scanline opacity-[0.07] mix-blend-overlay" />
      <div className="absolute inset-0 pointer-events-none z-[100] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.02),rgba(0,0,255,0.03))] bg-[length:100%_4px,4px_100%] opacity-30" />
      <div className="absolute inset-0 elite-radar-bg opacity-[0.03] pointer-events-none" />

      {/* 🛰️ SYSTEM TELEMETRY (LCD PANEL) */}
      <div className="h-16 bg-slate-950 flex items-center px-6 overflow-hidden relative shrink-0 border-b-[6px] border-primary/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,158,117,0.15)_0%,transparent_100%)] animate-pulse" />
        <div className="flex items-center gap-12 whitespace-nowrap animate-marquee">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-12">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-3 h-3",
                  booting ? "bg-amber-500 animate-pulse" : "bg-primary animate-ping shadow-[0_0_15px_#1D9E75]"
                )} />
                <span className="text-[10px] font-mono font-black uppercase tracking-[0.4em] text-primary">
                  {booting ? "BOOTING_KERNEL..." : `OZMAR_OS_v2.5 // NODE: ${mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'} // PWR: 100%`}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Server size={12} className="text-white/20" />
                <span className="text-[10px] font-mono font-black uppercase tracking-[0.4em] text-white/40">
                  LATENCY: 0.22MS // BUFFER: NOMINAL // STREAM: ENCRYPTED
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Signal size={12} className="text-white/20" />
                <span className="text-[10px] font-mono font-black uppercase tracking-[0.4em] text-white/30">
                  SYS_TIME: {time ? time.toLocaleTimeString() : '--:--:--'} // LOG_BUFFER: 0x00FF
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🏷️ TACTICAL COMMAND HEADER */}
      <div className="h-56 flex flex-col justify-center px-10 border-b-[10px] border-slate-950 relative z-10 bg-white dark:bg-slate-950 shrink-0">
        <div className="elite-radar-bg absolute inset-0 opacity-[0.2]" />
        
        <Link href="/dashboard" className="group relative">
          <div className="flex items-center gap-6 relative z-10">
            <div className="relative shrink-0">
              {/* Industrial Badge Icon */}
              <div className="w-24 h-24 flex items-center justify-center bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-black text-7xl shadow-[15px_15px_0px_0px_#1D9E75] transition-all group-hover:shadow-none group-hover:translate-x-2 group-hover:translate-y-2 duration-300 relative z-10 border-[6px] border-slate-950">
                O
              </div>
              {/* Decorative side ticks */}
              <div className="absolute -left-4 top-0 bottom-0 w-1.5 bg-primary/20" />
              <div className="absolute -right-4 top-0 bottom-0 w-1.5 bg-primary/20" />
              <div className="absolute -top-4 left-0 right-0 h-1.5 bg-primary/20" />
            </div>
            
            <div className="flex flex-col min-w-0">
              <h1 className="text-6xl elite-heading leading-[0.7] text-foreground tracking-tighter truncate">
                OZMAR <br/>
                <span className="text-primary group-hover:italic transition-all inline-block group-hover:translate-x-3">SPORT</span>
              </h1>
              <div className="flex items-center gap-3 mt-5">
                <div className="px-4 py-1.5 bg-slate-950 text-primary dark:bg-primary dark:text-slate-950 border-[3px] border-slate-950">
                  <span className="text-[11px] font-black uppercase tracking-[0.3em] leading-none">
                    ELITE_LEVEL
                  </span>
                </div>
                <div className="flex items-center gap-2 opacity-40">
                  <Cpu size={14} className="text-primary" />
                  <span className="text-[9px] font-mono font-bold tracking-widest uppercase">TACTICAL_SYS</span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* 🚀 NAVIGATION SECTORS */}
      <div className="flex-1 overflow-y-auto py-10 px-6 space-y-12 relative z-10 custom-scrollbar bg-slate-100/30 dark:bg-slate-900/5">
        
        {/* SECTOR ALPHA: OPERATIONS */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-4">
              <div className="w-4 h-4 bg-primary rotate-45 flex items-center justify-center border-2 border-slate-950 shadow-[3px_3px_0px_0px_rgba(29,158,117,0.3)]">
                <div className="w-2 h-2 bg-slate-950" />
              </div>
              <span className="elite-label text-sm text-foreground font-black tracking-[0.6em] uppercase">Operations</span>
            </div>
            <span className="text-[11px] font-mono text-primary/40 font-black">SEC_01</span>
          </div>
          
          <div className="space-y-4">
            {navItems.slice(0, 3).map((item, idx) => {
              const isActive = pathname === item.href;
              const isLocked = item.proRequired && !isPro;
              
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <Link
                    href={isLocked ? "/dashboard/billing" : item.href}
                    className={cn(
                      "group flex items-center justify-between px-6 py-6 transition-all relative overflow-hidden border-[6px]",
                      isActive 
                        ? "bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white shadow-[12px_12px_0px_0px_#1D9E75]" 
                        : "bg-transparent border-transparent hover:bg-white dark:hover:bg-slate-900/60 hover:border-slate-950 hover:shadow-[8px_8px_0px_0px_#1D9E75] text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <div className="absolute inset-0 elite-scanline opacity-30 pointer-events-none" />
                    )}
                    
                    <div className="flex items-center gap-6 relative z-10">
                      <div className={cn(
                        "transition-all duration-500 p-3 border-[3px]",
                        isActive 
                          ? "text-primary border-primary/40 bg-primary/10 shadow-[0_0_15px_rgba(29,158,117,0.2)]" 
                          : "text-muted-foreground/30 border-transparent group-hover:text-primary group-hover:border-primary/20 group-hover:bg-primary/5"
                      )}>
                        <item.icon className={cn("w-8 h-8", isActive && "animate-pulse")} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-4xl elite-heading tracking-[0.1em] leading-[0.75] mb-2">{item.name}</span>
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-mono opacity-50 uppercase tracking-[0.2em] font-black">
                             [{item.sector}]
                           </span>
                           <span className="text-[9px] font-mono text-primary font-black opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                             // {item.desc}
                           </span>
                        </div>
                      </div>
                    </div>
                    
                    {isLocked ? (
                      <div className="relative z-10 p-2 bg-amber-500/10 border-[3px] border-amber-500/30">
                        <Lock size={16} className="text-amber-500" />
                      </div>
                    ) : (
                      <div className="relative z-10 opacity-10 group-hover:opacity-50 transition-all">
                        <span className="text-[10px] font-mono font-black tracking-widest">{item.hotkey}</span>
                      </div>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* SECTOR SIGMA: ANALYTICS & TOOLS */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-4">
              <div className="w-4 h-4 border-[5px] border-slate-400 rotate-45 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]" />
              <span className="elite-label text-sm text-foreground font-black tracking-[0.6em] uppercase">Intelligence</span>
            </div>
            <span className="text-[11px] font-mono text-primary/40 font-black">SEC_02</span>
          </div>
          
          <div className="space-y-4">
            {navItems.slice(3).map((item, idx) => {
              const isActive = pathname === item.href;
              
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (idx + 3) * 0.08 }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "group flex items-center justify-between px-6 py-5 transition-all relative overflow-hidden border-[6px]",
                      isActive 
                        ? "bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white shadow-[12px_12px_0px_0px_#1D9E75]" 
                        : "bg-transparent border-transparent hover:bg-white dark:hover:bg-slate-900/60 hover:border-slate-950 hover:shadow-[8px_8px_0px_0px_#1D9E75] text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-6 relative z-10">
                      <div className={cn(
                        "transition-all duration-300 p-2.5 border-[3px]",
                        isActive ? "text-primary border-primary/40 bg-primary/10" : "text-muted-foreground/30 border-transparent group-hover:text-primary group-hover:border-primary/20"
                      )}>
                        <item.icon className="w-7 h-7" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-3xl elite-heading tracking-[0.1em] leading-[0.8] mb-1.5">{item.name}</span>
                        <span className="text-[10px] font-mono opacity-50 uppercase tracking-[0.2em] font-black">
                          NODE_0X{item.id} // SYS_STABLE
                        </span>
                      </div>
                    </div>
                    {isActive && (
                      <div className="w-3 h-3 bg-primary animate-pulse shadow-[0_0_10px_#1D9E75]" />
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* OVERRIDE CHANNEL (ADMIN) */}
        {user?.role === "admin" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pt-8"
          >
            <div className="flex items-center gap-4 mb-8 px-2">
              <div className="w-4 h-4 bg-red-600 shadow-[0_0_20px_rgba(220,38,38,0.6)] animate-pulse" />
              <span className="elite-label text-sm text-red-600 font-black tracking-[0.6em] uppercase">Root_Override</span>
            </div>
            <Link
              href="/admin/notifications"
              className={cn(
                "group flex items-center gap-6 px-6 py-8 transition-all border-[6px] relative overflow-hidden",
                pathname === "/admin/notifications" 
                  ? "bg-red-600 text-white border-red-600 shadow-[12px_12px_0px_0px_#000]" 
                  : "text-red-600/70 border-red-600/20 bg-red-600/5 hover:border-red-600 hover:bg-red-600/10 hover:text-white"
              )}
            >
              <div className="p-3 border-[3px] border-red-600/40 group-hover:border-white/40 bg-red-600/10">
                <ShieldAlert className="w-10 h-10 animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="text-4xl elite-heading tracking-widest leading-[0.75] mb-2">SYS_ADMIN</span>
                <span className="text-[10px] font-mono opacity-80 uppercase tracking-[0.3em] font-black italic">PRIORITY_ALPHA: 01</span>
              </div>
            </Link>
          </motion.div>
        )}
      </div>

      {/* 💎 COMMANDER TERMINAL FOOTER */}
      <div className="mt-auto p-8 space-y-8 relative z-20 border-t-[10px] border-slate-950 bg-slate-200/50 dark:bg-slate-950 shrink-0">
        <div className="flex items-center justify-between mb-2 px-2">
           <div className="flex items-center gap-3 opacity-50">
             <Terminal size={14} className="text-primary" />
             <span className="text-[10px] font-mono font-black uppercase tracking-[0.3em]">CONSOLE_v2.5_ELITE</span>
           </div>
           <div className="flex gap-2">
             {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 bg-primary/30" />)}
           </div>
        </div>
        
        <AnimatePresence>
          {!isPro && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative"
            >
              <div className="absolute -inset-1 bg-primary/20 blur opacity-25 animate-pulse" />
              <div className="relative elite-card-brutalist !p-6 shadow-[10px_10px_0px_0px_#1D9E75] bg-card border-[6px] border-slate-950">
                <div className="relative z-10 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-primary/10 border-[3px] border-primary/30">
                      <Crown size={24} className="text-primary animate-bounce" />
                    </div>
                    <h4 className="text-2xl elite-heading tracking-[0.1em] leading-none">UPGRADE_REQ</h4>
                  </div>
                  <p className="text-[11px] text-muted-foreground font-black uppercase tracking-tight leading-tight font-mono italic opacity-70">
                    PROTOCOLO: ACCESO RESTRINGIDO. SE REQUIERE NIVEL ELITE PARA DESBLOQUEAR SEÑALES_EV+.
                  </p>
                  <Button 
                    size="lg" 
                    className="w-full text-2xl elite-heading tracking-[0.2em] h-14 bg-slate-950 hover:bg-primary text-white rounded-none border-none transition-all shadow-[8px_8px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none" 
                    asChild
                  >
                    <Link href="/dashboard/billing">
                      AUTHORIZE_NOW <ChevronRight className="w-8 h-8 ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 👮 OPERATOR TACTICAL ID CARD */}
        <div className="space-y-8">
          <div className="flex items-center gap-6 p-6 border-[6px] border-slate-950 bg-white dark:bg-slate-900 relative overflow-hidden group/id shadow-[10px_10px_0px_0px_rgba(0,0,0,0.15)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all">
            <div className="elite-radar-bg absolute inset-0 opacity-[0.1] group-hover/id:opacity-[0.2]" />
            <div className="w-18 h-18 bg-slate-950 dark:bg-white flex items-center justify-center border-[6px] border-slate-950 shadow-[8px_8px_0px_0px_#1D9E75] shrink-0 relative z-10">
              <Fingerprint className="w-10 h-10 text-primary dark:text-slate-950" />
            </div>

            <div className="flex flex-col flex-1 min-w-0 relative z-10">
              <span className="text-[10px] font-mono font-black text-primary uppercase tracking-[0.4em] mb-2">Operator_ID</span>
              <span className="text-3xl elite-heading leading-none truncate text-foreground mb-3">
                {user?.username?.toUpperCase() || 'ANONYMOUS_OP'}
              </span>
              <div className={cn(
                "inline-flex items-center gap-3 px-3 py-1 border-[3px] w-fit",
                isElite ? "bg-primary/10 text-primary border-primary/40 shadow-[0_0_10px_rgba(29,158,117,0.1)]" : "bg-slate-100 dark:bg-slate-800 text-muted-foreground border-slate-400/30"
              )}>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] leading-none">
                  {user?.current_plan?.toUpperCase() || 'GUEST'}_CLEARANCE
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={logout}
            className="group flex items-center gap-5 px-8 py-6 text-2xl elite-heading tracking-[0.3em] text-muted-foreground hover:text-white hover:bg-red-600 transition-all w-full border-[6px] border-transparent hover:border-slate-950 hover:shadow-[10px_10px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <LogOut className="w-8 h-8 transition-transform group-hover:rotate-12" />
            <span>TERMINATE_SESSION</span>
          </button>
        </div>
      </div>
     </aside>
  );
}
