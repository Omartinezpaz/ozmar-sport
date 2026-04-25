"use client";

import { Lock, Star } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function LockedContent({ plan = "Pro", feature = "esta funcionalidad" }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-center group">
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 animate-pulse">
          <Lock className="h-8 w-8 text-primary" />
        </div>
        <h3 className="mb-2 text-xl font-bold">Contenido {plan}</h3>
        <p className="mb-6 max-w-xs text-sm text-muted-foreground">
          Suscríbete al plan <strong>{plan}</strong> para desbloquear {feature} y maximizar tus ganancias.
        </p>
        <Link href="/pricing" className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-white transition hover:scale-105 active:scale-95">
          <Star className="h-4 w-4" /> Mejorar mi cuenta
        </Link>
      </div>
      <div className="animate-pulse space-y-4 opacity-20 blur-sm pointer-events-none">
        <div className="h-20 w-full rounded-lg bg-gray-700" />
        <div className="h-4 w-3/4 rounded bg-gray-700" />
        <div className="h-4 w-1/2 rounded bg-gray-700" />
      </div>
    </div>
  );
}
