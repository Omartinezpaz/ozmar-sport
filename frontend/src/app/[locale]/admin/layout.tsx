"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import { Shield, LayoutDashboard, Users, Server, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Mounted } from "@/components/Mounted";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  // Protección de ruta a nivel de cliente
  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/");
    }
  }, [user, router]);

  if (!user || user.role !== "admin") return null;

  const menuItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Usuarios", href: "/admin/users", icon: Users },
    { label: "Sistema", href: "/admin/system", icon: Server },
    { label: "Config", href: "/admin/config", icon: Settings },
  ];

  return (
    <ErrorBoundary>
      <Mounted>
        <div className="min-h-screen bg-black flex overflow-hidden">
          {/* Sidebar */}
          <aside className="w-64 border-r border-white/10 bg-card/50 backdrop-blur-xl flex flex-col">
            <div className="p-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">Admin CP</span>
            </div>

            <nav className="flex-1 p-4 space-y-2">
              {menuItems.map((item) => (
                <Link key={item.label} href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-white/5 text-muted-foreground hover:text-foreground">
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-white/10">
              <button 
                onClick={() => { logout(); router.push("/"); }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-medium text-sm">
                <LogOut className="w-5 h-5" />
                Cerrar Sesión
              </button>
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">
            <header className="h-16 border-b border-white/10 px-8 flex items-center justify-between bg-black/50 backdrop-blur-md sticky top-0 z-10">
              <div className="text-sm font-medium text-muted-foreground">
                Sesión iniciada como <strong className="text-foreground">{user.username}</strong>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs ring-2 ring-primary/20">
                {user.username.charAt(0).toUpperCase()}
              </div>
            </header>

            <main className="p-8 max-w-7xl mx-auto">
              {children}
            </main>
          </div>
        </div>
      </Mounted>
    </ErrorBoundary>
  );
}
