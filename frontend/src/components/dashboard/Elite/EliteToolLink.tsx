'use client';

import Link from 'next/link';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface EliteToolLinkProps {
  href: string;
  icon: LucideIcon;
  title: string;
  sub: string;
  index?: number;
}

export function EliteToolLink({ href, icon: Icon, title, sub, index = 0 }: EliteToolLinkProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link 
        href={href || "#"} 
        className="group flex items-center justify-between p-6 bg-card border border-border rounded-2xl hover:border-primary/30 hover:bg-muted transition-all shadow-sm hover:shadow-2xl hover:shadow-primary/5"
      >
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 flex items-center justify-center bg-muted border border-border rounded-xl group-hover:bg-primary/10 group-hover:text-primary transition-all duration-500">
             <Icon size={24} className="group-hover:scale-110 transition-transform duration-500" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xl font-display font-black tracking-widest text-foreground leading-none group-hover:text-primary transition-colors uppercase">
              {title}
            </h4>
            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.3em] mt-1">
              {sub}
            </p>
          </div>
        </div>
        <div className="w-12 h-12 flex items-center justify-center bg-muted border border-border rounded-xl text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all duration-500">
          <ArrowUpRight size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>
      </Link>
    </motion.div>
  );
}
