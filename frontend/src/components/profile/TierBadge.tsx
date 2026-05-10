'use client';

import React from 'react';
import { Crown, Zap, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

const TIER_CONFIG: any = {
  Free: { bg: 'bg-slate-100', text: 'text-slate-500', border: 'border-slate-200', icon: Shield, label: 'FREE_MEMBER' },
  Pro: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', icon: Zap, label: 'PRO_ACCESS' },
  Elite: { bg: 'bg-primary/5', text: 'text-primary', border: 'border-primary/20', icon: Crown, label: 'ELITE_SYSTEM' }
}

export default function TierBadge({ tier }: { tier: string }) {
  const cfg = TIER_CONFIG[tier] || TIER_CONFIG.Free;
  const Icon = cfg.icon;

  return (
    <span className={cn(
      "inline-flex items-center gap-3 px-5 py-2 rounded-xl text-[10px] font-black border uppercase tracking-[0.25em] shadow-sm transition-all duration-500 hover:shadow-md",
      cfg.bg,
      cfg.text,
      cfg.border
    )}>
      <Icon size={14} className={cn(tier === 'Elite' && "animate-pulse")} /> 
      {cfg.label}
    </span>
  )
}
