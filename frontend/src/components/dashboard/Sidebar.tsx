"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Target, 
  BarChart3, 
  Settings, 
  Trophy,
  LogOut,
  Zap,
  Wallet,
  Activity,
  Fingerprint,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useHydration } from "@/hooks/useHydration";
import { useT, useLocale } from "@/hooks/useTranslations";

export function Sidebar({ isOpen, onClose }: Readonly<{ isOpen?: boolean; onClose?: () => void }>) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const mounted = useHydration();
  const t = useT('dashboard');
  const { locale, getLocalizedPath } = useLocale();

  const navItems = [
    { name: t('sidebar.home'), href: "/dashboard", icon: LayoutDashboard },
    { name: t('sidebar.picks'), href: "/dashboard/picks", icon: Target },
    { name: t('sidebar.value_bets'), href: "/dashboard/value-bets", icon: Zap, proRequired: true },
    { name: t('sidebar.metrics'), href: "/dashboard/stats", icon: Activity },
    { name: t('sidebar.quinielas'), href: "/quinielas/mundial-2026", icon: Trophy },
    { name: t('sidebar.bankroll'), href: "/dashboard/settings/bankroll", icon: Wallet },
    { name: t('sidebar.settings'), href: "/dashboard/settings", icon: Settings },
  ];


  if (!mounted) return null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[45] lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed left-0 top-0 z-50 h-screen w-[280px] flex flex-col transition-all duration-700 ease-in-out",
        "bg-card border-r border-border shadow-sm",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        
        {/* Brand */}
        <div className="px-12 py-16">
          <Link href={getLocalizedPath("/dashboard")} className="group">
            <h1 className="font-bebas text-5xl tracking-tight leading-none text-foreground">
              OZMAR <span className="text-primary italic">SPORT</span>
            </h1>
            <div className="mt-3 w-8 h-1 bg-primary group-hover:w-full transition-all duration-500" />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-10 space-y-4 py-8 overflow-y-auto">
          {navItems.map((item) => {
            const localizedHref = getLocalizedPath(item.href);
            const isActive = pathname === localizedHref;
            return (
              <Link
                key={item.name}
                href={localizedHref}
                className={cn(
                  "flex items-center gap-5 px-6 py-4 rounded-2xl transition-all duration-300 group relative",
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-muted-foreground hover:text-primary hover:bg-muted border border-transparent"
                )}
              >
                <item.icon size={18} className={cn("transition-transform group-hover:scale-110", isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                <span className="text-[11px] font-black uppercase tracking-[0.3em]">{item.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="sidebarActive" 
                    className="absolute right-6 w-1.5 h-1.5 rounded-full bg-primary" 
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-10 py-12 space-y-8 bg-muted/30 border-t border-border">
          <div className="flex items-center gap-4 px-6 py-4 bg-card rounded-2xl border border-border shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-bebas text-2xl text-primary-foreground">
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">{t('sidebar.active_analyst')}</span>
              <span className="text-sm font-bold text-foreground truncate">{user?.username || t('default_username')}</span>
            </div>
          </div>
          
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-destructive transition-colors w-full"
          >
            <LogOut size={14} />
            <span>{t('sidebar.logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
