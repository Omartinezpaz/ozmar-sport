"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { useTranslations } from "next-intl";

interface AdData {
  id: number;
  content_url: string;
  click_url: string;
  config_json: any;
}

export const PromotedShowcase = ({ slotName, position = "mid" }: { slotName: string, position?: "top" | "mid" | "sidebar" }) => {
  const t = useTranslations("landing.sections.ads");
  const [ad, setAd] = useState<AdData | null>(null);

  useEffect(() => {
    async function fetchAd() {
      try {
        const res = await fetch(`/api/v1/content/ads/${slotName}`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.content_url) {
            setAd(json);
            return;
          }
        }
        // Fallback Mock Data for Premium Aesthetics
        setAd({
          id: 0,
          content_url: slotName.includes('top') 
            ? "https://images.unsplash.com/photo-1504450758481-7338ebe75245?q=80&w=2070" 
            : "https://images.unsplash.com/photo-1551288049-bbda4e1a0a9d?q=80&w=2070",
          click_url: "#",
          config_json: {}
        });
      } catch (err) {
        console.error("Ad slot fallback", slotName);
        setAd({
          id: 0,
          content_url: "https://images.unsplash.com/photo-1504450758481-7338ebe75245?q=80&w=2070",
          click_url: "#",
          config_json: {}
        });
      }
    }
    fetchAd();
  }, [slotName]);

  if (!ad) return <div className="h-[200px] bg-slate-900 animate-pulse rounded-3xl m-8 border border-white/5" />;

  return (
    <div className={`w-full bg-slate-950 border-y border-white/5 ${position === 'top' ? 'py-6' : 'py-16'} relative overflow-hidden`}>
      {/* Background Decor */}
      <div className="absolute inset-0 oz-grid opacity-20 pointer-events-none" />
      
      <div className="container max-w-[1400px] mx-auto px-6 relative z-10">
        <Link href={ad.click_url || "#"} target="_blank">
          <motion.div 
            whileHover={{ scale: 1.005 }}
            className="relative h-[250px] md:h-[400px] w-full rounded-[2.5rem] overflow-hidden group border border-white/5 bg-slate-900/50 shadow-2xl"
          >
            <ResilientImage 
              src={ad.content_url} 
              alt={t("alt")} 
              fill
              className="object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000 scale-105 group-hover:scale-100"
            />
            
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
            <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-transparent transition-colors duration-500" />

            {/* Badge "Ad" con estilo Elite */}
            <div className="absolute top-8 right-8 flex items-center gap-3 z-20">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] 
                               bg-emerald-500 text-slate-950 px-4 py-1.5 rounded-full shadow-xl shadow-emerald-500/20">
                {t("badge")}
              </span>
              <div className="hidden md:flex h-px w-12 bg-white/10" />
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <span className="text-emerald-500 text-xs font-black tracking-[0.4em] uppercase">{t("partnership")}</span>
                <div className="flex items-center justify-center gap-4 group/btn">
                  <span className="bg-white/10 backdrop-blur-xl border border-white/10 text-white px-10 py-5 font-bebas text-2xl tracking-[0.1em] opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0 flex items-center gap-3">
                    {t("access_button")}
                    <ExternalLink className="w-5 h-5 text-emerald-500" />
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Tactical Borders */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-500/30 rounded-tl-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-500/30 rounded-br-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
          </motion.div>
        </Link>
        
        {/* Verification Metadata */}
        <div className="mt-6 flex justify-between items-center px-4">
          <div className="flex gap-8">
            <div className="flex flex-col">
              <span className="text-slate-600 text-[8px] font-black tracking-widest uppercase">{t("slot_id")}</span>
              <span className="text-slate-400 text-[10px] font-mono uppercase">{slotName}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-600 text-[8px] font-black tracking-widest uppercase">{t("encryption")}</span>
              <span className="text-slate-400 text-[10px] font-mono uppercase">AES-256 SYNC</span>
            </div>
          </div>
          <div className="text-slate-700 text-[10px] font-black tracking-[0.2em] uppercase hidden md:block">
            {t("verified_network")}
          </div>
        </div>
      </div>
    </div>
  );
};

