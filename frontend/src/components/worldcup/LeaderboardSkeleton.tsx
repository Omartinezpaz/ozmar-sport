"use client";

import React from "react";

export const LeaderboardSkeleton = () => {
  return (
    <div className="bg-white border border-ozmar-border overflow-hidden animate-pulse">
      <div className="px-8 py-6 border-b border-ozmar-border flex justify-between items-center bg-slate-50/50">
        <div className="h-6 w-32 bg-slate-200" />
        <div className="h-2 w-16 bg-slate-200" />
      </div>

      <div className="divide-y divide-ozmar-border">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="px-8 py-4 flex items-center gap-6">
            <div className="w-10 h-10 bg-slate-100 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 bg-slate-100" />
              <div className="h-2 w-16 bg-slate-100" />
            </div>
            <div className="text-right space-y-1">
              <div className="h-6 w-12 bg-slate-100 ml-auto" />
              <div className="h-2 w-8 bg-slate-100 ml-auto" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
