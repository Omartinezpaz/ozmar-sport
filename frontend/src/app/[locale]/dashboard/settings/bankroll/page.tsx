'use client';

import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Shield, 
  Zap, 
  Save, 
  RefreshCcw,
  AlertTriangle,
  Info
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

export default function BankrollSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    total_bankroll: 100,
    k_strategy: 'moderate_50',
    max_stake_pct: 5.0,
    min_stake_units: 1.0
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await apiClient.get('/bankroll/settings');
      if (response.data.success) {
        setSettings(response.data.data);
      }
    } catch (error) {
      toast.error("Error al cargar configuración de bankroll");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await apiClient.patch('/bankroll/settings', settings);
      if (response.data.success) {
        toast.success("Configuración de bankroll actualizada");
      }
    } catch (error) {
      toast.error("Error al guardar cambios");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 animate-pulse text-slate-500">Cargando preferencias...</div>;
  }

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3 font-bebas uppercase tracking-tight">
            <Wallet className="text-[#1D9E75]" /> Gestión de <span className="text-[#1D9E75]">Bankroll</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Configura cómo Ozmar calcula tus apuestas óptimas.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-[#1D9E75] hover:bg-[#158060] text-white px-6 py-2 rounded-xl font-bold transition-all disabled:opacity-50"
        >
          {saving ? <RefreshCcw className="animate-spin" size={18} /> : <Save size={18} />}
          {saving ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Basic Config */}
        <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 space-y-6">
          <h3 className="text-white font-black uppercase font-bebas tracking-wider flex items-center gap-2">
            <Shield size={18} className="text-blue-400" /> Configuración Base
          </h3>
          
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Bankroll Total (Unidades)</label>
              <input 
                type="number" 
                value={settings.total_bankroll}
                onChange={(e) => setSettings({...settings, total_bankroll: parseFloat(e.target.value)})}
                className="bg-slate-800 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#1D9E75] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Máximo por Apuesta (%)</label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  min="1" max="10" step="0.5"
                  value={settings.max_stake_pct}
                  onChange={(e) => setSettings({...settings, max_stake_pct: parseFloat(e.target.value)})}
                  className="flex-1 accent-[#1D9E75]"
                />
                <span className="text-white font-black w-12">{settings.max_stake_pct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Strategy Profile */}
        <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 space-y-6">
          <h3 className="text-white font-black uppercase font-bebas tracking-wider flex items-center gap-2">
            <Zap size={18} className="text-[#1D9E75]" /> Estrategia de Staking
          </h3>
          
          <div className="grid grid-cols-1 gap-3">
            {[
              { id: 'conservative_25', label: 'Conservador', pct: '25% Kelly', desc: 'Mínima varianza, crecimiento seguro.' },
              { id: 'moderate_50', label: 'Moderado', pct: '50% Kelly', desc: 'Estándar pro. Balance óptimo.' },
              { id: 'aggressive_75', label: 'Agresivo', pct: '75% Kelly', desc: 'Máximo crecimiento, alta volatilidad.' }
            ].map((strategy) => (
              <button
                key={strategy.id}
                onClick={() => setSettings({...settings, k_strategy: strategy.id})}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  settings.k_strategy === strategy.id 
                    ? 'bg-[#1D9E75]/10 border-[#1D9E75] text-white' 
                    : 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-black uppercase text-sm tracking-tight">{strategy.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    settings.k_strategy === strategy.id ? 'bg-[#1D9E75] text-white' : 'bg-slate-800 text-slate-500'
                  }`}>
                    {strategy.pct}
                  </span>
                </div>
                <p className="text-[10px] font-medium opacity-60">{strategy.desc}</p>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Kelly Explanation Card */}
      <div className="bg-[#1D9E75]/5 border border-[#1D9E75]/10 rounded-3xl p-8 flex gap-6 items-start">
        <div className="bg-[#1D9E75]/10 p-4 rounded-2xl">
          <Info className="text-[#1D9E75]" size={32} />
        </div>
        <div className="space-y-2">
          <h4 className="text-white font-black uppercase font-bebas tracking-wide text-lg">¿Qué es el Criterio de Kelly?</h4>
          <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
            Es una fórmula matemática utilizada para determinar el tamaño óptimo de una serie de apuestas. Ozmar calcula tu ventaja real (EV) y el riesgo (odds) para sugerirte un stake que maximice el crecimiento de tu capital a largo plazo sin arriesgar la quiebra. 
            <br/><br/>
            <strong className="text-[#1D9E75]">Recomendación:</strong> El 90% de los apostadores profesionales utilizan <span className="underline italic">Half-Kelly (50%)</span> para suavizar las malas rachas inevitables del deporte.
          </p>
        </div>
      </div>

      <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 flex items-center gap-4">
        <AlertTriangle className="text-amber-500 shrink-0" size={20} />
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
          Nota: Los cálculos de stake son sugerencias basadas en modelos matemáticos. La decisión final siempre es responsabilidad del usuario.
        </p>
      </div>

    </div>
  );
}
