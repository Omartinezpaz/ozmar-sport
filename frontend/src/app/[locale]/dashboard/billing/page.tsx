'use client';

import React, { useState } from 'react';
import { 
  CreditCard, 
  Crown, 
  Zap, 
  Shield, 
  Check, 
  ArrowRight,
  Star,
  Sparkles
} from 'lucide-react';
import { useAuthStore } from '@/hooks/useAuth';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';
import { useT } from '@/hooks/useTranslations';

export default function BillingPage() {
  const t = useT('dashboard');
  const user = useAuthStore((state) => state.user);
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'elite' | string>(user?.current_plan || 'free');
  const [annual, setAnnual] = useState(false);

  const plans = [
    {
      id: 'free',
      name: t('billing.plans.free.name'),
      price: '0',
      period: t('billing.plans.free.period'),
      description: t('billing.plans.free.description'),
      features: t.raw('billing.plans.free.features'),
      highlight: false,
      icon: Zap,
      color: 'text-slate-400',
      borderColor: 'border-border',
      bgColor: 'bg-slate-900/50',
    },
    {
      id: 'pro',
      name: t('billing.plans.pro.name'),
      price: '19.99',
      period: t('billing.plans.pro.period'),
      description: t('billing.plans.pro.description'),
      features: t.raw('billing.plans.pro.features'),
      highlight: true,
      icon: Crown,
      color: 'text-[#1D9E75]',
      borderColor: 'border-[#1D9E75]/30',
      bgColor: 'bg-[#1D9E75]/5',
      badge: t('billing.plans.pro.badge'),
    },
    {
      id: 'elite',
      name: t('billing.plans.elite.name'),
      price: '49.99',
      period: t('billing.plans.elite.period'),
      description: t('billing.plans.elite.description'),
      features: t.raw('billing.plans.elite.features'),
      highlight: false,
      icon: Star,
      color: 'text-amber-500',
      borderColor: 'border-amber-500/20',
      bgColor: 'bg-amber-500/5',
      badge: t('billing.plans.elite.badge'),
    },
  ];

  return (
    <div className="space-y-10 pb-20 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <header className="text-center space-y-4 pt-6">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 bg-[#1D9E75]/10 rounded-2xl">
            <CreditCard className="w-8 h-8 text-[#1D9E75]" />
          </div>
        </div>
        <h1 className="text-6xl md:text-7xl font-black font-bebas text-slate-300 uppercase tracking-tighter">
          {t.rich('billing.title', {
            accent: (chunks) => <span className="text-[#1D9E75]">{chunks}</span>
          })}
        </h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs max-w-lg mx-auto">
          {t('billing.subtitle')}
        </p>

        {/* Annual toggle */}
        <div className="flex items-center justify-center gap-4 pt-4">
          <span className={`text-sm font-bold uppercase tracking-widest ${!annual ? 'text-slate-300' : 'text-slate-500'}`}>
            {t('billing.monthly')}
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className={`w-14 h-7 rounded-full relative transition-colors ${annual ? 'bg-[#1D9E75]' : 'bg-slate-700'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-slate-300 absolute top-1 transition-transform ${annual ? 'translate-x-8' : 'translate-x-1'}`} />
          </button>
          <span className={`text-sm font-bold uppercase tracking-widest ${annual ? 'text-slate-300' : 'text-slate-500'}`}>
            {t('billing.annual')} <span className="text-[#1D9E75] text-[10px]">{t('billing.discount')}</span>
          </span>
        </div>
      </header>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative rounded-3xl p-8 border transition-all hover:scale-[1.02] cursor-pointer ${
              plan.highlight 
                ? 'border-[#1D9E75]/40 bg-slate-900/80 shadow-2xl shadow-[#1D9E75]/10 ring-1 ring-[#1D9E75]/20' 
                : `${plan.borderColor} ${plan.bgColor}`
            }`}
            onClick={() => setSelectedPlan(plan.id)}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1D9E75] text-slate-950 text-[9px] font-black px-4 py-1 rounded-full tracking-[0.2em] uppercase">
                {plan.badge}
              </div>
            )}

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${plan.highlight ? 'bg-[#1D9E75]/10' : 'bg-white/5'}`}>
                  <plan.icon className={`w-6 h-6 ${plan.color}`} />
                </div>
                <h3 className="text-2xl font-black font-bebas text-slate-300 uppercase tracking-tight">{plan.name}</h3>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black font-bebas text-slate-300">
                  ${annual ? (parseFloat(plan.price) * 0.8 * 12).toFixed(0) : plan.price}
                </span>
                <span className="text-slate-500 font-bold text-sm">
                  {plan.price === '0' ? '' : annual ? t('billing.period_year') : plan.period}
                </span>
              </div>

              <p className="text-slate-400 text-sm font-medium">{plan.description}</p>

              <ul className="space-y-3">
                {(plan.features as string[]).map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? 'text-[#1D9E75]' : 'text-slate-500'}`} />
                    <span className="text-slate-300 font-medium">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 ${
                  plan.highlight
                    ? 'bg-[#1D9E75] hover:bg-[#158060] text-slate-950 shadow-lg shadow-[#1D9E75]/20'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-border'
                }`}
              >
                {user?.current_plan === plan.id ? t('billing.current_plan') : t('billing.select')}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Ad Banner for free users */}
      <RotatingAdBanner 
        slotName="page_interstitial" 
        variant="horizontal"
        intervalSeconds={20}
        freeOnly={true}
        userPlan={user?.current_plan}
      />

      {/* Security Footer */}
      <div className="bg-slate-900/50 border border-border rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Shield className="w-8 h-8 text-[#1D9E75]" />
          <div>
            <p className="text-slate-300 font-black uppercase tracking-tight font-bebas text-lg">{t('billing.secure_payment')}</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{t('billing.stripe_note')}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="w-12 h-8 bg-white/5 rounded-lg flex items-center justify-center text-[8px] font-black text-slate-500">VISA</div>
          <div className="w-12 h-8 bg-white/5 rounded-lg flex items-center justify-center text-[8px] font-black text-slate-500">MC</div>
          <div className="w-12 h-8 bg-white/5 rounded-lg flex items-center justify-center text-[8px] font-black text-slate-500">AMEX</div>
        </div>
      </div>
    </div>
  );
}
