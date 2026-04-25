"use client";

import { useAuthStore } from "@/hooks/useAuth";
import { Bell, Menu, Crown, ChevronRight, UserCircle, Search, Terminal, Zap, ShieldCheck, Wifi, Cpu, Activity, LayoutGrid } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export function Header() {
  const user = useAuthStore((state) => state.user);
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isElite = user?.current_plan === "elite" || user?.current_plan === "premium";
  const isPremium = user?.current_plan === "pro" || isElite;

  // Simple breadcrumbs logic
  const paths = pathname.split('/').filter(Boolean).slice(1);
  const breadcrumbs = paths.length > 0 ? paths.map((path, index) => {
    const isLast = index === paths.length - 1;
    const readableName = path.charAt(0).toUpperCase() + path.slice(1).replace('-', '_').toUpperCase();
    return (
        <div key={path} className="flex items-center">
            {index > 0 && <span className="mx-4 text-slate-950/20 dark:text-white/10 font-mono text-xl font-black">//</span>}
            <div className="flex flex-col">
               <span className="text-[9px] font-mono font-black text-primary/40 leading-none mb-1">
                 {isLast ? "ACTIVE_PATH" : `LEVEL_0${index + 1}`}
               </span>
               <span className={cn(
                 "transition-all uppercase tracking-tighter",
                 isLast 
                   ? "text-foreground font-black elite-heading text-5xl leading-[0.8]" 
                   : "text-muted-foreground/50 font-black elite-heading text-3xl leading-[0.8]"
               )}>
                   {readableName}
               </span>
            </div>
        </div>
    );
  }) : [
    <div key="home" className="flex flex-col">
       <span className="text-[9px] font-mono font-black text-primary/40 leading-none mb-1">SYSTEM_ROOT</span>
       <span className="text-foreground font-black elite-heading text-5xl leading-[0.8] uppercase tracking-tighter">DASHBOARD</span>
    </div>
  ];

  return (
    <header className={cn(
      "h-32 sticky top-0 z-30 lg:ml-80 flex items-center justify-between px-8 lg:px-16 overflow-hidden transition-all duration-700",
      "border-b-[6px] border-slate-950 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.3)]",
      isScrolled && "h-24 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl"
    )}>
        {/* 📡 GLOBAL DECORATIVE ELEMENTS */}
        <div className="absolute inset-0 elite-radar-bg opacity-[0.08] pointer-events-none" />
        <div className="absolute inset-0 elite-scanline opacity-[0.04] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-px h-full bg-slate-950/5 dark:bg-white/5" />
        <div className="absolute top-0 right-1/2 w-px h-full bg-slate-950/5 dark:bg-white/5" />

        <div className="flex items-center gap-10 relative z-10">
            <Button variant="ghost" size="icon" className="lg:hidden text-foreground hover:bg-slate-100 dark:hover:bg-white/5 rounded-none border-4 border-slate-950 bg-white">
                <Menu className="w-8 h-8" />
            </Button>
            
            <div className="hidden md:flex items-center">
                {breadcrumbs}
            </div>
            
            {/* 🛰️ REAL-TIME SYSTEM STATUS */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="hidden xl:flex items-center gap-6 px-6 py-3 border-4 border-slate-950 bg-white dark:bg-slate-950 shadow-[8px_8px_0px_0px_#1D9E75] ml-12 relative overflow-hidden group"
            >
               <div className="absolute inset-0 bg-primary/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
               <div className="flex items-center gap-4 relative z-10">
                 <div className="relative">
                   <div className="w-3 h-3 bg-primary rounded-full animate-ping absolute inset-0" />
                   <div className="w-3 h-3 bg-primary rounded-full relative z-10" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black elite-heading tracking-[0.2em] leading-none mb-1">STREAM_STATUS</span>
                    <span className="text-[9px] font-mono text-primary font-bold leading-none uppercase">NOMINAL // 1.2MS</span>
                 </div>
               </div>
               <div className="h-8 w-[2px] bg-slate-950/10 dark:bg-white/10 relative z-10" />
               <div className="flex flex-col relative z-10">
                  <span className="text-[10px] font-black elite-heading tracking-[0.2em] leading-none mb-1">KERNEL_NODE</span>
                  <span className="text-[9px] font-mono text-muted-foreground font-bold leading-none uppercase">0x{mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'}</span>
               </div>
            </motion.div>
        </div>

        <div className="flex items-center gap-12 relative z-10">
            {/* ⌨️ COMMAND INPUT */}
            <div className="hidden lg:flex items-center gap-6">
               <div className="relative group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3 z-10 pointer-events-none">
                    <Terminal size={16} className="text-primary group-focus-within:animate-pulse" />
                    <span className="text-[11px] font-mono font-black text-primary/40 group-focus-within:text-primary transition-colors">{">>"}</span>
                  </div>
                  <input 
                    type="text" 
                    placeholder="ENTER_CMD_OR_SEARCH..." 
                    className={cn(
                      "bg-slate-950/5 dark:bg-white/5 border-4 border-slate-950/10 dark:border-white/10 transition-all w-80 px-16 py-4",
                      "text-sm font-black uppercase tracking-[0.2em] font-mono text-foreground",
                      "focus:outline-none focus:border-slate-950 dark:focus:border-primary focus:bg-white dark:focus:bg-slate-900 focus:shadow-[10px_10px_0px_0px_#1D9E75]"
                    )}
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-20 group-hover:opacity-100 transition-opacity">
                    <kbd className="text-[10px] font-mono font-black bg-slate-200 dark:bg-slate-800 px-2 py-1 border-2 border-slate-950">ESC</kbd>
                  </div>
               </div>
            </div>

            {/* 🔔 TACTICAL UTILITIES */}
            <div className="flex items-center gap-6">
              <div className="relative group">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative text-foreground hover:bg-primary/10 transition-all border-4 border-slate-950 w-16 h-16 rounded-none bg-white dark:bg-slate-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
                >
                    <Bell className="w-8 h-8" />
                    <span className="absolute top-4 right-4 w-3.5 h-3.5 bg-primary border-4 border-white dark:border-slate-950 rounded-full animate-pulse" />
                </Button>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-slate-950 rotate-45 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div className="relative group hidden sm:block">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative text-foreground hover:bg-primary/10 transition-all border-4 border-slate-950 w-16 h-16 rounded-none bg-white dark:bg-slate-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
                >
                    <LayoutGrid className="w-8 h-8" />
                </Button>
              </div>
            </div>

            {/* 👮 OPERATOR QUICK ACCESS */}
            <div className="flex items-center gap-10 pl-12 border-l-[6px] border-slate-950 relative group/profile cursor-pointer">
                <div className="text-right hidden sm:block">
                    <div className="text-3xl font-black elite-heading tracking-widest leading-none text-foreground mb-2 group-hover/profile:text-primary transition-colors">
                      {useAuthStore((s) => s.isLoading) 
                        ? 'IDENTIFYING...' 
                        : (user?.username?.toUpperCase() || 'GUEST_OPERATOR')}
                    </div>
                    <div className="flex items-center justify-end gap-3">
                        <div className="flex items-center gap-2">
                           <Activity size={10} className={cn("text-primary", useAuthStore((s) => s.isLoading) ? "animate-spin" : "animate-pulse")} />
                           <span className="text-[9px] font-mono text-muted-foreground font-bold tracking-[0.2em] uppercase">
                             {useAuthStore((s) => s.isLoading) ? "SYNCING_NODE" : "LINK_ACTIVE"}
                           </span>
                        </div>
                        <div className={cn(
                          "px-3 py-1 border-2 text-[10px] font-black uppercase tracking-[0.2em] leading-none",
                          isElite 
                            ? "text-slate-950 border-slate-950 bg-primary shadow-[4px_4px_0px_0px_rgba(29,158,117,0.3)]" 
                            : "text-muted-foreground border-slate-950/20 bg-slate-950/5"
                        )}>
                          {useAuthStore((s) => s.isLoading) ? "???" : (user?.current_plan?.toUpperCase() || 'GUEST_ACCESS')}
                        </div>
                    </div>
                </div>
                
                <div className="relative">
                  {/* Hexagon-style Profile Container */}
                  <div className="w-18 h-18 relative z-10 bg-slate-950 dark:bg-white border-4 border-slate-950 flex items-center justify-center text-white dark:text-slate-950 shadow-[8px_8px_0px_0px_#1D9E75] transition-all group-hover/profile:shadow-none group-hover/profile:translate-x-1 group-hover/profile:translate-y-1">
                      {user?.username ? (
                          <span className="font-bebas text-5xl pt-2">{user.username.charAt(0).toUpperCase()}</span>
                      ) : (
                          <UserCircle className="w-10 h-10" />
                      )}
                  </div>
                  
                  {isElite && (
                    <div className="absolute -top-3 -right-3 w-10 h-10 bg-primary border-4 border-slate-950 flex items-center justify-center z-20 rotate-12 group-hover/profile:rotate-0 transition-transform shadow-xl">
                      <ShieldCheck size={20} className="text-slate-950" />
                    </div>
                  )}
                  
                  {/* Decorative LCD segment behind profile */}
                  <div className="absolute -inset-2 border-2 border-slate-950/10 dark:border-white/10 opacity-0 group-hover/profile:opacity-100 transition-opacity scale-110 group-hover/profile:scale-100 duration-500 pointer-events-none" />
                </div>
            </div>
        </div>
    </header>
  );
}



