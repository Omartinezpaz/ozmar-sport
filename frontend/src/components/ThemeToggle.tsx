"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Error de hidratación fix
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className={cn("w-10 h-10 md:w-12 md:h-12 border border-border", className)} />;
  }

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <button
      onClick={toggleTheme}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleTheme();
        }
      }}
      className={cn(
        "w-10 h-10 md:w-12 md:h-12 flex items-center justify-center transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary",
        "bg-slate-100 dark:bg-slate-900 border border-border dark:border-white/10",
        "text-slate-950 dark:text-primary",
        "shadow-[4px_4px_0px_hsl(var(--primary)/0.1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]",
        className
      )}
      aria-label="Toggle theme"
      title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      {theme === "dark" ? (
        <Sun size={20} className="animate-in fade-in zoom-in duration-500" />
      ) : (
        <Moon size={20} className="animate-in fade-in zoom-in duration-500" />
      )}
    </button>
  );
}
