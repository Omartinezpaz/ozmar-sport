"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import { Shield, LayoutDashboard, Users, Server, LogOut, ArrowLeft, Newspaper, Zap, DollarSign } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Mounted from "@/components/Mounted";

import { useTranslations } from "next-intl";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("admin");
  const { user, logout, isLoading, isHydrated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Solo redirigir si ya terminamos de hidratar Y de cargar el perfil,
    // y aún así no hay usuario o no es admin.
    if (isHydrated && !isLoading && user?.role !== "admin") {
      router.push("/");
    }
  }, [user, isLoading, isHydrated, router]);

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-100 border-t-primary rounded-full animate-spin" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{t("layout.loading")}</span>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") return null;

  const menuItems = [
    { label: t("sidebar.menu.dashboard"), href: "/admin/dashboard", icon: LayoutDashboard },
    { label: t("sidebar.menu.audit"), href: "/admin/audit", icon: Shield },
    { label: t("sidebar.menu.cms"), href: "/admin/cms", icon: Newspaper },
    { label: t("sidebar.menu.financial"), href: "/admin/financial", icon: DollarSign },
    { label: t("sidebar.menu.users"), href: "/admin/users", icon: Users },
    { label: t("sidebar.menu.system"), href: "/admin/system", icon: Server },
    { label: t("sidebar.menu.notifications"), href: "/admin/notifications", icon: Zap },
  ];

  return (
    <ErrorBoundary>
      <Mounted>
        <div className="min-h-screen bg-slate-950 flex overflow-hidden font-barlow text-slate-300">
          {/* Minimalist Admin Sidebar - DARK ELITE */}
          <aside className="w-[280px] border-r border-border bg-slate-950 flex flex-col relative z-20">
            <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
            <div className="p-10 border-b border-border relative z-10">
              <Link href="/admin/dashboard" className="group">
                <h1 
                  className="font-bebas text-4xl tracking-tight text-slate-300 leading-none"
                  dangerouslySetInnerHTML={{ __html: t("layout.title") }}
                />
                <p className="text-[8px] font-black uppercase tracking-[0.4em] text-emerald-500/40 mt-2">{t("sidebar.unit")}</p>
              </Link>
            </div>

            <nav className="flex-1 px-6 space-y-3 py-8 overflow-y-auto">
              {menuItems.map((item) => {
                const isActive = pathname.includes(item.href);
                return (
                  <Link 
                    key={item.label} 
                    href={item.href || "#"}
                    className={cn(
                      "flex items-center gap-4 px-6 py-4 transition-all duration-300 group rounded-xl border-2",
                      isActive 
                        ? "bg-primary border-primary text-slate-950 shadow-[6px_6px_0px_0px_rgba(16,185,129,0.2)]" 
                        : "bg-white/5 border-transparent text-slate-500 hover:border-border hover:text-slate-300 hover:bg-white/[0.07]"
                    )}
                  >
                    <item.icon size={18} className={cn("transition-transform group-hover:scale-110", isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-300")} />
                    <span className="text-[11px] font-black uppercase tracking-[0.3em] truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-8 border-t border-border bg-slate-900/30 space-y-4">
              <Link 
                href="/"
                className="flex items-center justify-center gap-3 w-full py-3 border border-border text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 hover:bg-slate-800 hover:text-slate-300 transition-all rounded-lg"
              >
                <ArrowLeft size={12} />
                <span>{t("sidebar.public_site")}</span>
              </Link>

              <button 
                onClick={() => { logout(); router.push("/"); }}
                className="flex items-center justify-center gap-3 w-full py-3 text-[9px] font-black uppercase tracking-[0.3em] text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all rounded-lg"
              >
                <LogOut size={12} />
                <span>{t("sidebar.logout")}</span>
              </button>
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto bg-slate-950 relative">
             <div className="absolute inset-0 bg-oz-grid opacity-[0.02] pointer-events-none" />
            
            <header className="h-24 px-12 flex items-center justify-between bg-slate-950 border-b border-border relative z-10">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500/40">{t("header.active_session")}</span>
                <span className="text-xl font-bebas font-black text-slate-300 uppercase tracking-tight">{user.username}</span>
              </div>
              
              <div className="w-12 h-12 bg-slate-300 text-slate-950 flex items-center justify-center font-bebas text-2xl border-2 border-primary shadow-[4px_4px_0px_0px_rgba(16,185,129,0.5)]">
                {user.username.charAt(0).toUpperCase()}
              </div>
            </header>

            <main className="p-12 max-w-[1400px] relative z-10">
              {children}
            </main>
          </div>
        </div>
      </Mounted>
    </ErrorBoundary>
  );
}
