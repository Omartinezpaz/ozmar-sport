'use client';

import React, { useState } from 'react';
import NotificationPrefsPanel from '@/components/notifications/NotificationPrefsPanel';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Settings, User, Shield, CreditCard, Wallet, Lock, Bell, ChevronRight, Save } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/hooks/useAuth';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';
import Link from 'next/link';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);

  return (
    <div className="space-y-10 pb-20 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
         <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#1D9E75]/10 rounded-2xl flex items-center justify-center text-[#1D9E75] border border-[#1D9E75]/20 shadow-lg shadow-[#1D9E75]/10">
               <Settings size={28} />
            </div>
            <div>
               <h1 className="text-5xl font-black font-bebas text-white uppercase tracking-tighter">CONFIGURACIÓN <span className="text-[#1D9E75]">AVANZADA</span></h1>
               <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-1">Gestiona tu identidad digital, seguridad y preferencias del motor IA.</p>
            </div>
         </div>
      </header>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-slate-900/50 border border-white/5 p-1.5 rounded-3xl h-16 w-full lg:w-max flex justify-start gap-2 mb-10 overflow-x-auto overflow-y-hidden">
          <TabsTrigger value="profile" className="flex items-center gap-2 font-black font-bebas text-xl uppercase px-8 rounded-2xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950 transition-all">
            <User size={18} /> Perfil
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2 font-black font-bebas text-xl uppercase px-8 rounded-2xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950 transition-all">
            <Bell size={18} /> Alertas
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex items-center gap-2 font-black font-bebas text-xl uppercase px-8 rounded-2xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950 transition-all">
            <CreditCard size={18} /> Facturación
          </TabsTrigger>
          <TabsTrigger value="bankroll" className="flex items-center gap-2 font-black font-bebas text-xl uppercase px-8 rounded-2xl data-[state=active]:bg-[#1D9E75] data-[state=active]:text-slate-950 transition-all lg:hidden">
            <Wallet size={18} /> Bankroll
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <TabsContent value="profile" className="m-0 focus-visible:outline-none">
              <Card className="bg-slate-900/50 border-white/5 p-8 rounded-[2.5rem] backdrop-blur-md">
                <div className="space-y-8">
                   <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nombre de Usuario</label>
                         <input 
                            type="text" 
                            defaultValue={user?.username} 
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-bold focus:border-[#1D9E75] transition-all"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Correo Electrónico</label>
                         <input 
                            type="email" 
                            defaultValue={user?.email} 
                            disabled
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-slate-500 font-bold opacity-60"
                         />
                      </div>
                   </div>

                   <div className="pt-6 border-t border-white/5 space-y-6">
                      <h3 className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
                         <Lock size={20} className="text-[#1D9E75]" /> Cambio de Contraseña
                      </h3>
                      <div className="grid md:grid-cols-2 gap-6">
                         <input type="password" placeholder="Nueva Contraseña" className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-[#1D9E75] transition-all" />
                         <input type="password" placeholder="Confirmar Nueva Contraseña" className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-[#1D9E75] transition-all" />
                      </div>
                   </div>

                   <div className="flex justify-end pt-4">
                      <button className="bg-[#1D9E75] hover:bg-emerald-500 text-slate-950 px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-[#1D9E75]/20 flex items-center gap-2 transition-all">
                         <Save size={18} /> Guardar Perfil
                      </button>
                   </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="m-0 focus-visible:outline-none">
              <NotificationPrefsPanel />
            </TabsContent>

            <TabsContent value="billing" className="m-0 focus-visible:outline-none">
              <Card className="bg-slate-900/50 border-white/5 p-8 rounded-[2.5rem] backdrop-blur-md">
                <div className="text-center py-12 space-y-6">
                   <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 mx-auto">
                      <CreditCard size={40} />
                   </div>
                   <div>
                      <h3 className="text-3xl font-black font-bebas text-white uppercase tracking-tighter">Gestión de Suscripción</h3>
                      <p className="text-slate-500 text-sm font-medium mt-2">Actualmente estás en el plan <span className="text-[#1D9E75] font-black">{user?.role?.toUpperCase() || 'FREE'}</span></p>
                   </div>
                   <div className="flex flex-col sm:flex-row justify-center gap-4">
                      <Link href="/dashboard/billing" className="bg-white/5 hover:bg-white/10 border border-white/10 px-8 py-4 rounded-2xl text-white font-black uppercase tracking-widest text-xs transition-all">
                         Ver Otros Planes
                      </Link>
                      <button className="bg-[#1D9E75] hover:bg-emerald-500 text-slate-950 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-[#1D9E75]/10">
                         Administrar con Stripe
                      </button>
                   </div>
                </div>
              </Card>
            </TabsContent>
          </div>

          {/* Sidebar Area */}
          <aside className="space-y-8">
             {/* Quick Links Card */}
             <Card className="bg-slate-900/80 border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl">
                <h3 className="text-xl font-black font-bebas text-white uppercase tracking-tight mb-6">Acceso Rápido</h3>
                <div className="space-y-3">
                   <Link href="/dashboard/settings/bankroll" className="flex items-center justify-between p-4 bg-white/5 hover:bg-[#1D9E75]/10 rounded-2xl border border-white/5 hover:border-[#1D9E75]/20 group transition-all">
                      <div className="flex items-center gap-3">
                         <Wallet className="text-blue-400" size={20} />
                         <span className="text-xs font-black uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">Estrategia Bankroll</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-600 group-hover:text-[#1D9E75]" />
                   </Link>
                   <Link href="/dashboard/profile" className="flex items-center justify-between p-4 bg-white/5 hover:bg-[#1D9E75]/10 rounded-2xl border border-white/5 hover:border-[#1D9E75]/20 group transition-all">
                      <div className="flex items-center gap-3">
                         <Shield className="text-emerald-500" size={20} />
                         <span className="text-xs font-black uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">Auditoría Pública</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-600 group-hover:text-[#1D9E75]" />
                   </Link>
                </div>
             </Card>

             {/* 📢 Sidebar Ad Slot */}
             <RotatingAdBanner 
                slotName="dashboard_sidebar" 
                variant="sidebar" 
                intervalSeconds={20}
                className="rounded-3xl border border-white/5 overflow-hidden"
             />

             {/* Security Note */}
             <div className="p-6 bg-[#1D9E75]/5 rounded-3xl border border-[#1D9E75]/10 flex items-start gap-4">
                <Shield className="text-[#1D9E75] shrink-0" size={24} />
                <p className="text-[10px] text-slate-500 font-bold uppercase leading-relaxed tracking-wider">
                   Tu seguridad es nuestra prioridad. Todos los datos de facturación son gestionados por <span className="text-white">Stripe</span> con encriptación de nivel bancario AES-256.
                </p>
             </div>
          </aside>
        </div>
      </Tabs>
      
      {/* 📢 Bottom Ad Banner */}
      <RotatingAdBanner 
        slotName="dashboard_bottom" 
        variant="inline" 
        intervalSeconds={30}
        className="rounded-3xl overflow-hidden border border-white/5"
      />
    </div>
  );
}

