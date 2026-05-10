'use client';

import React from 'react';
import NotificationPrefsPanel from '@/components/notifications/NotificationPrefsPanel';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Settings, User, Shield, CreditCard, Wallet, Lock, Bell, ChevronRight, Save, Activity } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/hooks/useAuth';
import { useT, useLocale } from '@/hooks/useTranslations';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';
import Link from 'next/link';
import Mounted from '@/components/Mounted';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const t = useT('settings');
  const { getLocalizedPath } = useLocale();

  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-white min-h-screen pt-12 overflow-x-hidden">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* 🚀 Zen Elite Header */}
        <section className="relative z-10 px-4 lg:px-12 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto text-center">
            <div className="inline-flex flex-col items-center gap-8">
               <div className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-primary shadow-2xl shadow-slate-200 group transition-all duration-700 hover:rotate-90">
                  <Settings size={40} />
               </div>
               <div className="space-y-3">
                  <h1 className="text-5xl md:text-7xl lg:text-8xl text-slate-900 leading-none uppercase font-black tracking-tighter">{t('title')} <span className="text-primary italic font-display">{t('advanced')}</span></h1>
                  <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">{t('subtitle')}</p>
               </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 px-4 lg:px-12">
          <div className="container max-w-[1400px] mx-auto">
            <Tabs defaultValue="profile" className="w-full space-y-16">
              <div className="flex justify-center border-b border-slate-100">
                <TabsList className="bg-transparent h-auto p-0 gap-8 lg:gap-16 overflow-x-auto justify-center no-scrollbar w-full max-w-5xl">
                  {[
                    { id: 'profile', label: t('tabs.profile'), icon: User },
                    { id: 'notifications', label: t('tabs.notifications'), icon: Bell },
                    { id: 'billing', label: t('tabs.billing'), icon: CreditCard },
                    { id: 'bankroll', label: t('tabs.bankroll'), icon: Wallet },
                  ].map((tab) => (
                    <TabsTrigger 
                      key={tab.id}
                      value={tab.id} 
                      className="px-0 py-8 data-[state=active]:bg-transparent rounded-none bg-transparent font-display font-black text-3xl lg:text-4xl uppercase tracking-tighter text-slate-200 transition-all border-b-8 border-transparent hover:text-slate-400 data-[state=active]:text-slate-900 data-[state=active]:border-primary whitespace-nowrap"
                    >
                      <tab.icon size={20} className="mr-3 inline-block" /> {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="flex justify-center w-full">
                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                  <div className="lg:col-span-8">
                    <TabsContent value="profile" className="m-0 focus-visible:outline-none">
                      <Card className="bg-white border-slate-200 p-8 lg:p-12 rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700">
                        <div className="space-y-12">
                           <div className="grid md:grid-cols-2 gap-10">
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] px-2">{t('profile.identity_name')}</Label>
                                 <Input
                                    type="text" 
                                    defaultValue={user?.username} 
                                    className="h-16 rounded-2xl bg-slate-50 border-slate-100 text-slate-900 font-display font-black text-xl px-6 focus:bg-white focus:border-primary transition-all"
                                 />
                              </div>
                              <div className="space-y-4">
                                 <Label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] px-2">{t('profile.email_registered')}</Label>
                                 <Input
                                    type="email" 
                                    defaultValue={user?.email} 
                                    disabled
                                    className="h-16 rounded-2xl bg-slate-100 border-slate-200 text-slate-400 font-display font-black text-xl px-6 opacity-60 cursor-not-allowed"
                                 />
                              </div>
                           </div>

                           <div className="pt-12 border-t border-slate-50 space-y-10">
                              <div className="flex items-center gap-4">
                                 <div className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_10px_rgba(29,158,117,0.5)]" />
                                 <h3 className="text-3xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center gap-4">
                                    <Lock size={24} className="text-primary" /> {t('profile.credentials_change')}
                                  </h3>
                              </div>
                              <div className="grid md:grid-cols-2 gap-10">
                                 <Input type="password" placeholder={t('profile.new_password')} className="h-16 rounded-2xl bg-slate-50 border-slate-100 text-slate-900 font-display font-black text-xl px-6 focus:bg-white focus:border-primary transition-all" />
                                 <Input type="password" placeholder={t('profile.confirm_password')} className="h-16 rounded-2xl bg-slate-50 border-slate-100 text-slate-900 font-display font-black text-xl px-6 focus:bg-white focus:border-primary transition-all" />
                              </div>
                           </div>

                           <div className="flex justify-end pt-6">
                              <Button className="h-20 px-16 rounded-2xl bg-slate-900 text-white font-display font-black text-2xl tracking-widest shadow-xl shadow-slate-200 flex items-center gap-4 hover:bg-primary transition-all active:scale-95">
                                 <Save size={24} /> {t('profile.save_changes')}
                              </Button>
                           </div>
                        </div>
                      </Card>
                    </TabsContent>

                    <TabsContent value="notifications" className="m-0 focus-visible:outline-none">
                      <NotificationPrefsPanel />
                    </TabsContent>

                    <TabsContent value="billing" className="m-0 focus-visible:outline-none">
                      <Card className="bg-white border-slate-200 p-8 lg:p-12 rounded-[4rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700">
                        <div className="text-center py-10 lg:py-20 space-y-12 relative overflow-hidden">
                           <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/[0.03] rounded-full blur-[80px]" />
                           <div className="w-32 h-32 bg-amber-50 rounded-[2.5rem] flex items-center justify-center text-amber-500 mx-auto shadow-xl shadow-amber-500/5 border border-amber-100 group transition-all duration-700 hover:rotate-12">
                              <CreditCard size={56} />
                           </div>
                           <div className="space-y-4">
                              <h3 className="text-4xl lg:text-5xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">{t('billing.title')}</h3>
                              <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">{t('billing.current_plan')}: <span className="text-primary">{user?.role?.toUpperCase() || 'FREE_LEVEL'}</span></p>
                           </div>
                           <div className="flex flex-col sm:flex-row justify-center gap-6 lg:gap-8 pt-8">
                              <Link href={getLocalizedPath("/dashboard/billing")} className="h-20 px-10 bg-white border border-slate-200 rounded-2xl text-slate-900 font-display font-black text-xl flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm tracking-widest whitespace-nowrap">
                                 {t('billing.explore_plans')}
                              </Link>
                              <Button className="h-20 px-10 bg-slate-900 text-white rounded-2xl font-display font-black text-xl hover:bg-primary transition-all shadow-xl shadow-slate-200 tracking-widest whitespace-nowrap">
                                 {t('billing.admin_stripe')}
                              </Button>
                           </div>
                        </div>
                      </Card>
                    </TabsContent>

                    <TabsContent value="bankroll" className="m-0 focus-visible:outline-none">
                      <Card className="bg-white border-slate-200 p-8 lg:p-12 rounded-[4rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700">
                        <div className="text-center py-10 lg:py-20 space-y-12">
                           <div className="w-32 h-32 bg-primary/10 rounded-[2.5rem] flex items-center justify-center text-primary mx-auto">
                              <Wallet size={56} />
                           </div>
                           <div className="space-y-4">
                              <h3 className="text-4xl lg:text-5xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">{t('bankroll.title')}</h3>
                              <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">{t('bankroll.subtitle')}</p>
                           </div>
                           <p className="text-slate-500 max-w-2xl mx-auto text-lg lg:text-xl leading-relaxed">
                              {t('bankroll.description')}
                           </p>
                           <div className="pt-8">
                              <Link href={getLocalizedPath("/dashboard/settings/bankroll")} className="inline-flex h-20 px-12 lg:px-16 bg-primary text-white rounded-2xl font-display font-black text-xl lg:text-2xl items-center justify-center hover:bg-slate-900 transition-all shadow-xl shadow-primary/20 tracking-widest">
                                 {t('bankroll.setup_now')}
                              </Link>
                           </div>
                        </div>
                      </Card>
                    </TabsContent>
                  </div>

                  {/* 🛰️ Sidebar (Zen Elite) */}
                  <aside className="lg:col-span-4 space-y-12">
                     <Card className="bg-white border-slate-200 rounded-[3rem] p-8 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
                        <h3 className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight mb-8 flex items-center gap-4">
                           <Activity size={20} className="text-primary" /> {t('quick_access.title')}
                        </h3>
                        <div className="space-y-5">
                           <Link href={getLocalizedPath("/dashboard/settings/bankroll")} className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl group hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 text-blue-500 group-hover:scale-110 transition-transform">
                                    <Wallet size={18} />
                                 </div>
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">{t('quick_access.bankroll')}</span>
                              </div>
                              <ChevronRight size={18} className="text-slate-300 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                           </Link>
                           <Link href={getLocalizedPath("/dashboard/profile")} className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl group hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 text-emerald-500 group-hover:scale-110 transition-transform">
                                    <Shield size={18} />
                                 </div>
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">{t('quick_access.audit')}</span>
                              </div>
                              <ChevronRight size={18} className="text-slate-300 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                           </Link>
                        </div>
                     </Card>

                     <RotatingAdBanner 
                        slotName="dashboard_sidebar" 
                        variant="sidebar" 
                        intervalSeconds={20}
                        className="rounded-[3rem] border border-slate-200 overflow-hidden shadow-sm"
                     />

                     <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col gap-6 group hover:shadow-xl transition-all duration-700">
                        <div className="flex items-center gap-4">
                           <Shield className="text-primary animate-pulse" size={24} />
                           <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{t('security.protocol')}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-black uppercase leading-relaxed tracking-[0.2em]">
                           {t.rich('security.stripe_notice', {
                             stripe: (chunks) => <span className="text-slate-900">{chunks}</span>,
                             aes: (chunks) => <span className="text-primary">{chunks}</span>
                           })}
                        </p>
                     </div>
                  </aside>
                </div>
              </div>
            </Tabs>
          </div>
        </section>
      </Mounted>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
