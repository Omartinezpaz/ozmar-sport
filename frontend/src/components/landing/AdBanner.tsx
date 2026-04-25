"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface AdData {
  id: number;
  content_url: string;
  click_url: string;
  config_json: any;
}

export const AdBanner = ({ slotName, position = "mid" }: { slotName: string, position?: "top" | "mid" | "sidebar" }) => {
  const [ad, setAd] = useState<AdData | null>(null);

  useEffect(() => {
    async function fetchAd() {
      try {
        const res = await fetch(`/api/v1/content/ads/${slotName}`);
        if (res.ok) {
          const json = await res.json();
          setAd(json);
        }
      } catch (err) {
        console.error("Ad slot empty", slotName);
      }
    }
    fetchAd();
  }, [slotName]);

  if (!ad) return null;

  return (
    <div className={`w-full bg-slate-900 border-y border-slate-800 ${position === 'top' ? 'py-4' : 'py-12'}`}>
      <div className="container max-w-[1200px] mx-auto px-6">
        <Link href={ad.click_url} target="_blank">
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="relative h-[200px] md:h-[300px] w-full rounded-[2rem] overflow-hidden group shadow-2xl"
          >
            <img 
              src={ad.content_url} 
              alt="Promoción" 
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-all" />
            <div className="absolute inset-0 flex items-center justify-center">
               <span className="bg-white text-slate-950 px-8 py-3 font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
                  DESCUBRIR MÁS
               </span>
            </div>
          </motion.div>
        </Link>
        <div className="mt-4 text-right">
           <span className="text-[8px] font-black text-slate-700 tracking-[0.4em] uppercase">PUBLICIDAD · PATROCINADO</span>
        </div>
      </div>
    </div>
  );
};
