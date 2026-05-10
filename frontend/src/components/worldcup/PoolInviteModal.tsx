"use client";

import { useState } from "react";
import { Copy, Check, Share2, X, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PoolInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  inviteCode: string;
  poolName: string;
}

// ─── PoolInviteModal ───────────────────────────────────────────────────────────

export const PoolInviteModal = ({ 
  isOpen, 
  onClose, 
  inviteCode, 
  poolName 
}: PoolInviteModalProps) => {
  const [copied, setCopied] = useState(false);
  const inviteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/quinielas/mundial-2026/join?code=${inviteCode}`;

  const copy = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    toast.success("Enlace de invitación copiado");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border-4 border-slate-950 dark:border-white/10 p-12 z-[101] shadow-[12px_12px_0px_0px_rgba(0,0,0,0.15)] dark:shadow-none"
          >
            <div className="space-y-12">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Invitación Élite</span>
                  </div>
                  <h3 className="text-4xl font-bebas font-black text-slate-950 dark:text-white uppercase leading-none">
                    INVITA A TU <br /> 
                    <span className="text-primary">EQUIPO</span>
                  </h3>
                </div>
                <button onClick={onClose} className="text-slate-950/20 hover:text-slate-950 dark:text-white/20 dark:hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-8">
                <p className="text-[10px] font-black text-slate-950/40 dark:text-white/40 uppercase tracking-[0.2em] leading-relaxed border-l-4 border-primary pl-4">
                  Comparte este enlace exclusivo para que tus amigos se unan al pool <span className="text-slate-950 dark:text-white font-bold">{poolName}</span>.
                </p>

                {/* Enlace Display */}
                <div className="space-y-4">
                  <label className="text-[9px] font-black text-slate-950/20 dark:text-white/20 uppercase tracking-widest font-mono">Enlace de Acceso Directo</label>
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 border-2 border-slate-950 dark:border-white/10 p-4 group">
                    <LinkIcon size={14} className="text-slate-950/20 dark:text-white/20" />
                    <input 
                      readOnly 
                      value={inviteUrl}
                      className="flex-1 bg-transparent text-[10px] font-mono text-slate-950/60 dark:text-white/60 focus:outline-none"
                    />
                    <button 
                      onClick={copy}
                      className="p-2 text-slate-950 dark:text-white hover:text-primary transition-colors"
                    >
                      {copied ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                {/* Código Grande */}
                <div className="bg-slate-50 dark:bg-white/5 border-2 border-dashed border-slate-950/20 dark:border-white/10 p-8 text-center space-y-4">
                  <p className="text-[9px] font-black text-slate-950/20 dark:text-white/20 uppercase tracking-widest font-mono">Código de Activación</p>
                  <p className="text-5xl font-bebas font-black text-slate-950 dark:text-white tracking-[0.2em] uppercase">{inviteCode}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4">
                <button 
                  onClick={copy}
                  className="h-16 w-full flex items-center justify-center gap-4 bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-black font-bebas text-xl tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)] transition-all hover:bg-primary hover:text-slate-950 group"
                >
                  <Share2 size={14} className="group-hover:rotate-12 transition-transform" />
                  Compartir Enlace
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
