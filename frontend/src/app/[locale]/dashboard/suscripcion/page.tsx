'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, AlertTriangle, ExternalLink, Zap, Shield, BarChart } from 'lucide-react';
import { useT } from '@/hooks/useTranslations';

export default function SubscriptionPage() {
  const t = useT('dashboard');
  const [loading, setLoading] = useState(true);
  const [subData, setSubData] = useState<any>(null);
  const [stats, setStats] = useState({
    alertsUsed: 12,
    alertsLimit: 50,
    predictionsViewed: 8,
    predictionsLimit: 20
  });

  useEffect(() => {
    // Simulación de carga de datos desde /me
    setTimeout(() => {
      setSubData({
        plan: 'Pro',
        status: 'active',
        expires: '2026-05-20',
        price: '9.99',
        currency: 'USD'
      });
      setLoading(false);
    }, 800);
  }, []);

  const handleStripePortal = async () => {
    try {
      // API call to /billing-portal
      const mockUrl = "https://billing.stripe.com/p/session/test_123";
      window.location.href = mockUrl;
    } catch (error) {
      console.error("Error redirecting to Stripe", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">{t('subscription.title')}</h1>
        <p className="text-slate-400">{t('subscription.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Plan Current Status */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
               <span className="px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-xs font-bold border border-green-500/20 flex items-center gap-1">
                 <CheckCircle size={12} /> {t('subscription.status_active')}
               </span>
            </div>
            
            <div className="flex items-start gap-6">
              <div className="p-4 bg-blue-600/10 rounded-2xl border border-blue-500/20">
                <Zap className="text-blue-500" size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Plan {subData.plan}</h2>
                <p className="text-slate-400 mb-4">{t('subscription.monthly_advanced')}</p>
                <div className="flex flex-wrap gap-4 text-sm">
                   <div className="flex items-center gap-2 text-slate-300 bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
                     <CreditCard size={14} /> ${subData.price} / mes
                   </div>
                   <div className="flex items-center gap-2 text-slate-300 bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
                     <Shield size={14} /> {t('subscription.renews_on', { date: subData.expires })}
                   </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-800 flex items-center justify-between">
               <p className="text-slate-400 text-sm">{t('subscription.manage_note')}</p>
               <button 
                onClick={handleStripePortal}
                className="flex items-center gap-2 px-6 py-2.5 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-all transform active:scale-95 shadow-lg shadow-white/5"
               >
                 {t('subscription.manage_stripe')} <ExternalLink size={16} />
               </button>
            </div>
          </div>

          {/* Usage Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                   <span className="text-slate-400 text-sm font-medium">{t('subscription.metrics.alerts')}</span>
                   <span className="text-blue-400 text-sm font-bold">{stats.alertsUsed} / {stats.alertsLimit}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
                   <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                </div>
                <p className="text-xs text-slate-500">{t('subscription.metrics.reset_note')}</p>
             </div>

             <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                   <span className="text-slate-400 text-sm font-medium">{t('subscription.metrics.predictions')}</span>
                   <span className="text-purple-400 text-sm font-bold">{stats.predictionsViewed} / {stats.predictionsLimit}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
                   <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: '40%' }}></div>
                </div>
                <p className="text-xs text-slate-500">{t('subscription.metrics.monthly_limit')}</p>
             </div>
          </div>
        </div>

        {/* Info & Benefits Sidebar */}
        <div className="space-y-6">
           <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900 border border-indigo-500/20 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <BarChart size={18} className="text-indigo-400" /> {t('subscription.benefits.title')}
              </h3>
              <ul className="space-y-3 text-sm text-slate-300">
                {(t.raw('subscription.benefits.items') as string[]).map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <button className="w-full mt-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:brightness-110 transition-all">
                {t('subscription.benefits.upgrade')}
              </button>
           </div>

           <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl flex items-start gap-3">
              <AlertTriangle className="text-yellow-500 shrink-0" size={18} />
              <p className="text-xs text-slate-400">
                {t('subscription.stripe_warning')}
              </p>
           </div>
        </div>

      </div>
    </div>
  );
}
