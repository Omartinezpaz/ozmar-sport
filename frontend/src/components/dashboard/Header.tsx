"use client";

import { useAuthStore } from "@/hooks/useAuth";
import { Bell, Menu, UserCircle, Search, ShieldCheck, LayoutGrid } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

import { useT } from "@/hooks/useTranslations";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export function Header({ onToggleSidebar }: Readonly<HeaderProps>) {
  const t = useT('dashboard');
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

  const isElite = user?.current_plan === "elite";

  // Simple breadcrumbs logic
  const paths = pathname.split('/').filter(Boolean).slice(1);
  const breadcrumbs = paths.length > 0 ? paths.map((path, index) => {
    const isLast = index === paths.length - 1;
    // Attempt to translate the path segment, fallback to formatted uppercase if not found
    const pathKey = `header.paths.${path.replace('-', '_')}`;
    const readableName = t.has(pathKey) ? t(pathKey) : path.charAt(0).toUpperCase() + path.slice(1).replace('-', '_').toUpperCase();
    return (
        <div key={path} className="flex items-center">
            {index > 0 && <span className="mx-4 text-border font-black text-xl tracking-widest">/</span>}
            <div className="flex flex-col">
               <span className="text-[9px] font-black text-primary uppercase tracking-widest leading-none mb-1.5">
                 {isLast ? t('header.current_location') : `${t('header.level')} ${index + 1}`}
               </span>
               <span className={cn(
                 "transition-all font-black font-bebas uppercase tracking-tighter",
                 isLast 
                   ? "text-foreground text-3xl md:text-5xl leading-[0.8]" 
                   : "text-muted-foreground text-2xl md:text-3xl leading-[0.8]"
               )}>
                   {readableName}
               </span>
            </div>
        </div>
    );
  }) : [
     <div key="home" className="flex flex-col">
        <span className="text-[9px] font-black text-primary uppercase tracking-widest leading-none mb-1.5">{t('header.core_system')}</span>
        <span className="text-foreground font-black font-bebas text-5xl leading-[0.8] uppercase tracking-tighter">{t('header.dashboard')}</span>
     </div>
  ];

  return (
    <header className={cn(
      "h-24 md:h-32 sticky top-0 z-40 lg:ml-[280px] flex items-center justify-between px-6 md:px-10 lg:px-14 transition-all duration-500",
      "bg-background/90 backdrop-blur-xl border-b border-border",
      isScrolled && "h-20 md:h-24 shadow-sm"
    )}>

        <div className="flex items-center gap-12 relative z-10">
            <button 
                onClick={(e) => {
                    e.preventDefault();
                    onToggleSidebar?.();
                }}
                className="lg:hidden flex items-center justify-center text-primary bg-muted border border-border w-12 h-12 rounded-xl shadow-sm active:scale-95 transition-all"
            >
                <Menu className="w-6 h-6" />
            </button>
            
            <div className="hidden md:flex items-center">
                {breadcrumbs}
            </div>
            
            {/* 🛰️ STATUS BADGE (PRISTINE) */}
            <div className="hidden xl:flex items-center gap-5 px-6 py-3.5 bg-foreground/[0.02] border border-border rounded-2xl ml-12 shadow-inner">
               <div className="flex items-center gap-4 relative z-10">
                 <div className="relative">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping absolute inset-0" />
                   <div className="w-2 h-2 bg-emerald-500 rounded-full relative z-10 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                 </div>
                  <div className="flex flex-col">
                     <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">{t('header.connection_id')}</span>
                    <span className="text-[10px] font-black text-muted-foreground/70 uppercase tracking-widest">
                       0x{mounted ? Math.random().toString(16).substring(2, 6).toUpperCase() : '----'}
                    </span>
                 </div>
               </div>
            </div>
        </div>

        <div className="flex items-center gap-10 relative z-10">
            {/* 🔍 SEARCH (PRISTINE) */}
            <div className="hidden lg:flex items-center">
               <div className="relative group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3 z-10 pointer-events-none">
                    <Search size={18} className="text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                   <input 
                    type="text" 
                    placeholder={t('header.search_placeholder')} 
                    className={cn(
                      "bg-muted border border-border rounded-2xl transition-all w-80 px-16 py-4",
                      "text-xs font-bold uppercase tracking-widest text-foreground placeholder:text-muted-foreground",
                      "focus:outline-none focus:border-primary focus:bg-background focus:shadow-sm"
                    )}
                  />
               </div>
            </div>

            {/* 🔔 UTILITIES */}
            <div className="flex items-center gap-5">
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative w-14 h-14 rounded-2xl bg-muted border border-border text-muted-foreground hover:bg-background hover:text-primary transition-all"
              >
                  <Bell className="w-7 h-7" />
                  <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-primary border-2 border-background rounded-full" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative hidden sm:flex w-14 h-14 rounded-2xl bg-muted border border-border text-muted-foreground hover:bg-background hover:text-primary transition-all"
              >
                  <LayoutGrid className="w-7 h-7" />
              </Button>
            </div>

            {/* 👮 PROFILE */}
            <div className="flex items-center gap-8 pl-10 border-l border-border group/profile cursor-pointer">
                <div className="text-right hidden sm:block">
                    <div className="text-2xl font-black font-bebas tracking-widest leading-none text-foreground mb-1.5 group-hover/profile:text-primary transition-colors">
                      {user?.username?.toUpperCase() || t('default_username')}
                    </div>
                    <div className="flex items-center justify-end gap-2">
                         <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                         <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                            {isElite ? t('header.elite_member') : t('header.pro_access')}
                         </span>
                     </div>
                </div>
                
                <div className="relative">
                  <div className="w-16 h-16 bg-muted text-muted-foreground rounded-2xl flex items-center justify-center font-black text-2xl border border-border transition-all group-hover/profile:bg-primary group-hover/profile:text-primary-foreground group-hover/profile:-translate-y-1 group-hover/profile:shadow-lg">
                      {user?.username ? (
                          <span className="font-bebas text-4xl pt-1">{user.username.charAt(0).toUpperCase()}</span>
                      ) : (
                          <UserCircle className="w-8 h-8" />
                      )}
                  </div>
                  {isElite && (
                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-primary border-2 border-background rounded-full flex items-center justify-center z-20 shadow-lg">
                      <ShieldCheck size={14} className="text-primary-foreground" />
                    </div>
                  )}
                </div>
            </div>
        </div>
    </header>
  );
}
