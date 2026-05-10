"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

import { ResilientImage } from "../ui/ResilientImage";
import { cn } from "@/lib/utils";

interface AdData {
  id: number;
  slot_name: string;
  ad_type: string;
  content_url: string;
  click_url: string;
  config_json: any;
  impression_count: number;
  click_count: number;
  is_active: boolean;
}

interface RotatingAdBannerProps {
  /** Slot position identifier — maps to ad_slots.slot_name in DB */
  slotName: string;
  /** Visual variant */
  variant?: "horizontal" | "sidebar" | "inline" | "sticky-bottom";
  /** Rotation interval in seconds (default 15s) */
  intervalSeconds?: number;
  /** Whether the user can dismiss the ad */
  dismissible?: boolean;
  /** Additional CSS class */
  className?: string;
  /** If true, only show for free/guest users */
  freeOnly?: boolean;
  /** Current user plan — pass to hide ads for premium */
  userPlan?: string;
}

/**
 * RotatingAdBanner — Timed rotation ad component.
 * Fetches all active ads for a given slot and cycles through them.
 * Tracks impressions and clicks via the backend API.
 */
export const RotatingAdBanner: React.FC<RotatingAdBannerProps> = ({
  slotName,
  variant = "horizontal",
  intervalSeconds = 15,
  dismissible = false,
  className = "",
  freeOnly = false,
  userPlan,
}) => {
  const [ads, setAds] = useState<AdData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  // Premium check (evaluated after hooks)
  const isPremium = userPlan === "pro" || userPlan === "elite" || userPlan === "premium";

  useEffect(() => {
    async function fetchAds() {
      try {
        const res = await fetch(`/api/v1/content/ads/slot/${slotName}`);
        if (res.ok) {
          const json = await res.json();
          // API returns array of ads for slot, or single ad wrapped
          const adList = Array.isArray(json) ? json : json.data ? (Array.isArray(json.data) ? json.data : [json.data]) : [json];
          setAds(adList.filter((a: AdData) => a.is_active));
        }
      } catch (err) {
        // Fallback: try single ad endpoint
        try {
          const res = await fetch(`/api/v1/content/ads/${slotName}`);
          if (res.ok) {
            const json = await res.json();
            setAds([json]);
          }
        } catch {
          console.warn(`Ad slot "${slotName}" empty`);
        }
      }
    }
    fetchAds();
  }, [slotName]);

  // Timed rotation
  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, intervalSeconds * 1000);
    return () => clearInterval(timer);
  }, [ads.length, intervalSeconds]);

  // Track click
  const handleClick = useCallback(async (adId: number) => {
    try {
      await fetch(`/api/v1/content/ads/${adId}/click`, { method: "POST" });
    } catch {}
  }, []);

  // Don't show ads for premium users if freeOnly is set (AFTER hooks)
  if (freeOnly && isPremium) return null;
  if (dismissed || ads.length === 0) return null;

  const currentAd = ads[currentIndex];
  if (!currentAd) return null;

  const variantStyles: Record<string, string> = {
    horizontal: "w-full py-6",
    sidebar: "w-full py-4",
    inline: "w-full py-3",
    "sticky-bottom": "fixed bottom-0 left-0 right-0 z-50 py-3 lg:ml-64",
  };

  return (
    <div className={`${variantStyles[variant]} ${className}`}>
      <div className={`${variant === "sticky-bottom" ? "px-4 lg:px-8" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentAd.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <Link
              href={currentAd.click_url || "#"}
              onClick={() => handleClick(currentAd.id)}
              target={currentAd.click_url?.startsWith("http") ? "_blank" : "_self"}
              className="block"
            >
              {currentAd.ad_type === "image" ? (
                <div className={`relative overflow-hidden rounded-2xl group ${
                  variant === "horizontal" ? "h-[160px] md:h-[200px]" :
                  variant === "sidebar" ? "h-[180px]" :
                  variant === "inline" ? "h-[100px]" :
                  "h-[80px]"
                }`}>
                  <ResilientImage
                    src={currentAd.content_url}
                    alt="Publicidad patrocinada"
                    fill
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-transparent to-slate-950/40 group-hover:from-slate-950/30 transition-all duration-500" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <span className="bg-emerald-500 text-slate-950 text-[8px] font-black px-2 py-0.5 rounded tracking-[0.2em] uppercase shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                      PATROCINADO
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="bg-emerald-500 text-slate-950 px-6 py-2 text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20">
                      VER MÁS
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  className="rounded-2xl overflow-hidden border border-white/5"
                  dangerouslySetInnerHTML={{ __html: currentAd.content_url }}
                />
              )}
            </Link>

            {/* Rotation indicators */}
            {ads.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-3">
                {ads.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className={cn(
                      "h-1 rounded-full transition-all duration-500",
                      i === currentIndex ? "w-6 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "w-2 bg-slate-800 hover:bg-slate-700"
                    )}
                  />
                ))}
              </div>
            )}

            {/* Dismiss button */}
            {dismissible && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDismissed(true); }}
                className="absolute top-2 right-2 w-6 h-6 bg-slate-950/60 backdrop-blur-sm rounded-full flex items-center justify-center text-emerald-500/50 hover:text-emerald-500 hover:bg-slate-950/80 transition-all z-10 border border-white/5"
              >
                <X size={12} />
              </button>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Tiny legal label */}
        <div className="mt-1 text-right">
          <span className="text-[7px] font-bold text-slate-700 tracking-[0.3em] uppercase">
            PUBLICIDAD_TRANSACCIONAL
          </span>
        </div>
      </div>
    </div>
  );
};
