'use client';

import { useState } from 'react';
import { Check, Star, Zap, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function UpgradePage() {
  const t = useTranslations('dashboard.upgrade');
  const tb = useTranslations('dashboard.billing');
  const [loading, setLoading] = useState<string | null>(null);

  const PLANS = [
    { 
      id: 'pro', 
      name: tb('plans.pro.name'), 
      price: '$19', 
      period: tb('plans.pro.period'), 
      priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO, 
      description: tb('plans.pro.description'),
      features: [
        tb('plans.pro.features.0'),
        tb('plans.pro.features.1'),
        tb('plans.pro.features.2'),
        tb('plans.pro.features.3'),
        tb('plans.pro.features.4'),
      ],
      color: 'emerald'
    },
    { 
      id: 'elite', 
      name: tb('plans.elite.name'), 
      price: '$39', 
      period: tb('plans.elite.period'), 
      priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ELITE, 
      description: tb('plans.elite.description'),
      features: [
        tb('plans.elite.features.0'),
        tb('plans.elite.features.1'),
        tb('plans.elite.features.2'),
        tb('plans.elite.features.3'),
        tb('plans.elite.features.4'),
        tb('plans.elite.features.5'),
      ], 
      highlighted: true,
      color: 'blue'
    }
  ];

  const handleSubscribe = async (priceId: string) => {
    if (!priceId) {
      alert(t('error_stripe'));
      return;
    }

    setLoading(priceId);
    try {
      const res = await fetch('/api/v1/billing/create-checkout-session', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ price_id: priceId })
      });

      if (!res.ok) throw new Error(t('error_gateway'));
      
      const { url } = await res.json();
      window.location.href = url;
    } catch (err: any) {
      alert(`⚠️ ${err.message || t('error_payment')}`);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="font-barlow py-10 px-4">
      <div className="text-center mb-16">
        <h2 className="text-sm font-black text-[#1D9E75] uppercase tracking-[0.4em] mb-4">{t('badge')}</h2>
        <h1 className="text-6xl md:text-7xl font-black font-bebas text-white leading-[0.8] tracking-tighter uppercase mb-6">
           {t.rich('title', {
             accent: (chunks) => <span className="text-[#1D9E75]">{chunks}</span>
           })}
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
          {t('subtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {PLANS.map(plan => (
          <div 
            key={plan.id} 
            className={`
              relative p-10 rounded-[3rem] border transition-all duration-500
              ${plan.highlighted 
                ? 'border-[#1D9E75] bg-white/5 shadow-[0_0_50px_rgba(29,158,117,0.1)]' 
                : 'border-white/10 bg-white/5 hover:border-white/20'}
            `}
          >
            {plan.highlighted && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#1D9E75] text-slate-950 text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-full">
                {t('recommended')}
              </div>
            )}

            <div className="mb-8 flex items-center gap-4">
              <div className={`p-4 rounded-2xl ${plan.highlighted ? 'bg-[#1D9E75] text-slate-950' : 'bg-white/10 text-white'}`}>
                {plan.highlighted ? <Star size={24} fill="currentColor" /> : <Zap size={24} />}
              </div>
              <div>
                <h3 className="text-3xl font-black font-bebas text-white uppercase tracking-tight">{plan.name}</h3>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-none mt-1">{plan.description}</p>
              </div>
            </div>

            <div className="mb-10">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black font-bebas text-white">{plan.price}</span>
                <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">{plan.period}</span>
              </div>
            </div>

            <ul className="space-y-4 mb-12">
              {plan.features.map(feature => (
                <li key={feature} className="flex items-center gap-3 text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-[#1D9E75]/20 flex items-center justify-center">
                    <Check size={12} className="text-[#1D9E75]" strokeWidth={4} />
                  </div>
                  <span className="text-sm font-bold tracking-wide uppercase">{feature}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleSubscribe(plan.priceId || '')}
              disabled={loading === plan.priceId}
              className={`
                w-full py-5 rounded-2xl font-black font-bebas text-2xl uppercase tracking-tight transition-all
                ${plan.highlighted 
                  ? 'bg-[#1D9E75] text-slate-950 hover:bg-[#168562] shadow-lg shadow-[#1D9E75]/20' 
                  : 'bg-white/10 text-white hover:bg-white/20'}
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {loading === plan.priceId ? t('processing') : t('start_now')}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center gap-6">
        <div className="flex items-center gap-3 text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
          <ShieldCheck size={16} /> {t('secure_footer')}
        </div>
      </div>
    </div>
  );
}

