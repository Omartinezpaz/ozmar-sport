import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionTitleProps {
  icon: LucideIcon;
  title: string;
  highlight: string;
  className?: string;
  variant?: 'light' | 'dark';
}

export const SectionTitle = ({ 
  icon: Icon, 
  title, 
  highlight, 
  className,
  variant = 'light'
}: SectionTitleProps) => {
  return (
    <div className={cn("flex items-center gap-4 mb-8", className)}>
      <div className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300",
        variant === 'light' 
          ? "bg-emerald-500/10 border-emerald-500/20" 
          : "bg-white/5 border-white/10"
      )}>
        <Icon className={cn(
          "transition-colors duration-300",
          variant === 'light' ? "text-emerald-600" : "text-emerald-500"
        )} size={20} />
      </div>
      <h2 className={cn(
        "text-4xl font-black font-bebas uppercase tracking-tight leading-none",
        variant === 'light' ? "text-slate-950" : "text-white"
      )}>
        {title} <span className="text-emerald-500 italic">{highlight}</span>
      </h2>
    </div>
  );
};
