"use client";

import { OzmarIcon } from "@/components/common/OzmarIcon"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { motion } from "framer-motion"

// ─── Tipos ────────────────────────────────────────────────────────────────────

type IconName =
  | "brain_circuit"
  | "xg_graph"
  | "prediction"
  | "ball_data"
  | "telegram_bolt"
  | "shield_check"

type Feature = {
  title:       string
  description: string
  iconName:    IconName
  badge:       string
}

interface FeatureGridProps {
  dark?: boolean
}

// ─── Variantes de tema ────────────────────────────────────────────────────────

const theme = {
  card: {
    dark:  "border-white/5 bg-slate-900/40 hover:border-emerald-500/30 hover:bg-slate-900/60 shadow-2xl",
    light: "border-slate-100 bg-slate-50/50 hover:border-emerald-500/30 hover:bg-white hover:shadow-xl shadow-slate-200/50",
  },
  icon: {
    dark:  { wrapper: "bg-white/5 group-hover:bg-emerald-500",  stroke: "#10b981", cls: "group-hover:stroke-slate-950" },
    light: { wrapper: "bg-slate-200/50 group-hover:bg-emerald-600", stroke: "#059669", cls: "group-hover:stroke-white"    },
  },
  title: {
    dark:  "text-white",
    light: "text-slate-900",
  },
  desc: {
    dark:  "text-slate-400",
    light: "text-slate-500",
  },
  badge: {
    dark:  "bg-white/5 border-white/10 text-slate-500 group-hover:text-emerald-500 group-hover:border-emerald-500/20 group-hover:bg-emerald-500/10",
    light: "bg-slate-200/50 border-slate-200 text-slate-400 group-hover:text-emerald-600 group-hover:border-emerald-600/20 group-hover:bg-emerald-600/5",
  },
  grid: {
    dark:  "opacity-10",
    light: "opacity-[0.05]",
  },
} as const

type ThemeKey = keyof typeof theme.card

// ─── FeatureCard ──────────────────────────────────────────────────────────────

function FeatureCard({ feature, t, index }: { feature: Feature; t: ThemeKey; index: number }) {
  const icon = theme.icon[t]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group relative p-10 rounded-[2.5rem] border transition-all duration-700 flex flex-col justify-between overflow-hidden",
        theme.card[t]
      )}
    >
      {/* 📡 Elite Scanline Effect */}
      <div className="absolute inset-0 elite-scanline opacity-0 group-hover:opacity-[0.03] pointer-events-none transition-opacity" />
      
      {/* 🟢 Glow Accent */}
      <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-emerald-500/0 group-hover:bg-emerald-500/5 blur-[80px] rounded-full transition-all duration-1000" />

      {/* Corner decorator */}
      <div className="absolute top-0 right-0 w-20 h-20 opacity-20 group-hover:opacity-100 transition-opacity pointer-events-none">
        <div className="absolute top-8 right-8 w-1 h-1 rounded-full bg-emerald-500" />
        <div className="absolute top-8 right-10 w-6 h-px bg-emerald-500/30 group-hover:bg-emerald-500 group-hover:w-8 transition-all duration-700" />
        <div className="absolute top-10 right-8 w-px h-6 bg-emerald-500/30 group-hover:bg-emerald-500 group-hover:h-8 transition-all duration-700" />
      </div>

      <div className="space-y-8 relative z-10">
        {/* Icono */}
        <div className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]",
          icon.wrapper
        )}>
          <OzmarIcon
            name={feature.iconName}
            size={32}
            stroke={icon.stroke}
            accent="#fff"
            className={cn("transition-colors", icon.cls)}
          />
        </div>

        {/* Texto */}
        <div className="space-y-4">
          <h3 className={cn("text-2xl font-display font-black tracking-widest uppercase transition-colors group-hover:text-emerald-500", theme.title[t])}>
            {feature.title}
          </h3>
          <p className={cn("text-sm leading-relaxed font-black uppercase tracking-wide opacity-80", theme.desc[t])}>
            {feature.description}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-10 flex items-center justify-between relative z-10">
        <span className={cn(
          "px-4 py-1.5 rounded-full border text-[8px] font-black tracking-[0.4em] uppercase transition-all",
          theme.badge[t]
        )}>
          {feature.badge}
        </span>
        <div className="flex gap-2 items-center">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 group-hover:animate-ping" />
          <div className="text-[6px] font-mono text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity uppercase">
            X-SYNC_v2
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── FeatureGrid ──────────────────────────────────────────────────────────────

export function FeatureGrid({ dark = true }: FeatureGridProps) {
  const t: ThemeKey = dark ? "dark" : "light"
  const tLanding = useTranslations("landing.sections.features")

  const FEATURES: Feature[] = [
    {
      title:       tLanding("items.dixon.title"),
      description: tLanding("items.dixon.description"),
      iconName:    "brain_circuit",
      badge:       tLanding("items.dixon.badge"),
    },
    {
      title:       tLanding("items.xg.title"),
      description: tLanding("items.xg.description"),
      iconName:    "xg_graph",
      badge:       tLanding("items.xg.badge"),
    },
    {
      title:       tLanding("items.ev.title"),
      description: tLanding("items.ev.description"),
      iconName:    "prediction",
      badge:       tLanding("items.ev.badge"),
    },
    {
      title:       tLanding("items.sync.title"),
      description: tLanding("items.sync.description"),
      iconName:    "ball_data",
      badge:       tLanding("items.sync.badge"),
    },
    {
      title:       tLanding("items.bot.title"),
      description: tLanding("items.bot.description"),
      iconName:    "telegram_bolt",
      badge:       tLanding("items.bot.badge"),
    },
    {
      title:       tLanding("items.portfolio.title"),
      description: tLanding("items.portfolio.description"),
      iconName:    "shield_check",
      badge:       tLanding("items.portfolio.badge"),
    },
  ]

  return (
    <div className={cn(
      "relative py-24 px-4 overflow-hidden rounded-[4rem]",
      dark ? "bg-transparent" : "bg-white"
    )}>
      {/* ⚡ Tactical Grid Background */}
      <div className={cn("absolute inset-0 gamer-grid pointer-events-none", theme.grid[t])} />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-transparent to-slate-950 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
          {FEATURES.map((feature, idx) => (
            <FeatureCard key={feature.title} feature={feature} t={t} index={idx} />
          ))}
        </div>
      </div>
    </div>
  )
}
