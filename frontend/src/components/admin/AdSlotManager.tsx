"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tv, Upload, ExternalLink } from "lucide-react";

export const AdSlotManager = ({ slots, onUpload }: { slots: any[], onUpload: (name: string, file: File) => Promise<void> }) => {
  return (
    <div className="grid gap-6">
      {slots.map((slot) => (
        <Card key={slot.id} className="bg-slate-900 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <Tv className="text-[#1D9E75]" />
              <CardTitle className="text-white">{slot.slot_name}</CardTitle>
            </div>
            <div className="text-xs font-black text-slate-500 uppercase tracking-widest">
              ID: {slot.id}
            </div>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center relative group">
                {slot.content_url ? (
                  <img src={slot.content_url} alt={slot.slot_name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-slate-600 uppercase text-[10px] font-black tracking-widest">Sin imagen</span>
                )}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                   <label className="cursor-pointer bg-white text-slate-950 px-6 py-2 font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                      <Upload size={14} />
                      Subir Nueva
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUpload(slot.slot_name, file);
                        }}
                      />
                   </label>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">URL de Destino</label>
                <div className="flex gap-2">
                  <Input 
                    value={slot.click_url || ''} 
                    readOnly 
                    className="bg-slate-950 border-slate-700 text-white text-xs" 
                  />
                  <Button variant="ghost" size="icon" asChild>
                    <a href={slot.click_url} target="_blank"><ExternalLink size={16} /></a>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Impresiones</p>
                  <p className="text-2xl font-black text-white">{slot.impression_count}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Clicks</p>
                  <p className="text-2xl font-black text-[#1D9E75]">{slot.click_count}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${slot.is_active ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-600'}`} />
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  {slot.is_active ? 'Slot Activo' : 'Slot Pausado'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
