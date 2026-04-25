"use client";

import { useState } from "react";
import { Share2, Copy, Check, Twitter, MessageCircle } from "lucide-react";

export function ShareCard({ code, title = "¡Mira mi progreso!" }: { code: string, title?: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/share/${code}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/5 space-y-4">
      <h3 className="text-sm font-bold opacity-70 uppercase tracking-widest">{title}</h3>
      
      <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/5 font-mono text-xs overflow-hidden">
        <span className="truncate flex-1">{shareUrl}</span>
        <button onClick={copyToClipboard} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button className="flex items-center justify-center gap-2 p-3 bg-[#1DA1F2]/10 text-[#1DA1F2] rounded-xl hover:bg-[#1DA1F2]/20 transition-all">
          <Twitter className="w-4 h-4" />
        </button>
        <button className="flex items-center justify-center gap-2 p-3 bg-[#25D366]/10 text-[#25D366] rounded-xl hover:bg-[#25D366]/20 transition-all">
          <MessageCircle className="w-4 h-4" />
        </button>
        <button className="flex items-center justify-center gap-2 p-3 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all font-bold text-xs">
          <Share2 className="w-4 h-4" /> COMPARTIR
        </button>
      </div>
    </div>
  );
}
