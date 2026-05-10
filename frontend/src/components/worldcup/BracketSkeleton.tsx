"use client";

import React from "react";
import { motion } from "framer-motion";

export const BracketSkeleton = () => {
  return (
    <div className="space-y-16 animate-pulse w-full max-w-full overflow-hidden">
      {/* Header Placeholder */}
      <div className="flex justify-between items-end border-b border-ozmar-border pb-8">
         <div className="space-y-3">
            <div className="h-2 w-32 bg-slate-200" />
            <div className="h-10 w-64 bg-slate-200" />
         </div>
      </div>

      {/* Bracket Matrix Placeholder */}
      <div className="flex justify-between gap-12 min-w-[1000px]">
        {/* Octavos */}
        <div className="space-y-12">
          {[1, 2].map((i) => (
            <div key={i} className="w-[220px] h-[120px] bg-slate-100 border border-ozmar-border-soft" />
          ))}
        </div>
        
        {/* Cuartos */}
        <div className="space-y-40 pt-20">
          <div className="w-[220px] h-[120px] bg-slate-100 border border-ozmar-border-soft" />
        </div>

        {/* Finalist Center */}
        <div className="flex flex-col items-center justify-center">
           <div className="w-[280px] h-[280px] rounded-full bg-slate-100 border-2 border-slate-200" />
        </div>

        {/* Cuartos (Right) */}
        <div className="space-y-40 pt-20">
          <div className="w-[220px] h-[120px] bg-slate-100 border border-ozmar-border-soft" />
        </div>

        {/* Octavos (Right) */}
        <div className="space-y-12">
          {[1, 2].map((i) => (
            <div key={i} className="w-[220px] h-[120px] bg-slate-100 border border-ozmar-border-soft" />
          ))}
        </div>
      </div>
    </div>
  );
};
