'use client';

import Link from 'next/link';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRevealAnimation } from '@/components/ui/PageTransition';

interface EliteToolLinkProps {
  href: string;
  icon: LucideIcon;
  title: string;
  sub: string;
  index?: number;
}

export function EliteToolLink({ href, icon: Icon, title, sub, index = 0 }: EliteToolLinkProps) {
  const reveal = useRevealAnimation(index * 0.05 + 0.4);

  return (
    <motion.div {...reveal}>
      <Link 
        href={href} 
        className="group flex items-center justify-between p-5 bg-white dark:bg-slate-900/50 border-2 border-slate-950 dark:border-slate-800 hover:border-primary dark:hover:border-primary transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-slate-800 border-2 border-slate-950 dark:border-slate-700 group-hover:bg-primary group-hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]">
             <Icon size={22} />
          </div>
          <div>
            <h4 className="elite-heading text-lg leading-none group-hover:text-primary transition-colors">
              {title}
            </h4>
            <p className="elite-label mt-1 text-[8px] opacity-50">
              {sub}
            </p>
          </div>
        </div>
        <div className="w-10 h-10 flex items-center justify-center bg-slate-950 text-white dark:bg-slate-800 group-hover:bg-primary transition-all">
          <ArrowUpRight size={18} />
        </div>
      </Link>
    </motion.div>
  );
}
