'use client';

import React from 'react';
import { Crown, Zap, Shield } from 'lucide-react';

const TIER_CONFIG: any = {
  Free: { bg: 'bg-slate-800', text: 'text-slate-400', icon: Shield, label: 'FREE' },
  Pro: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', icon: Zap, label: 'PRO' },
  Elite: { bg: 'bg-[#1D9E75]/10', text: 'text-[#1D9E75]', border: 'border-[#1D9E75]/20', icon: Crown, label: 'ELITE' }
}

export default function TierBadge({ tier }: { tier: string }) {
  const cfg = TIER_CONFIG[tier] || TIER_CONFIG.Free;
  const Icon = cfg.icon;

  return (
    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black border ${cfg.bg} ${cfg.text} ${cfg.border || 'border-transparent'} uppercase tracking-widest`}>
      <Icon size={12} /> {cfg.label}
    </span>
  )
}
