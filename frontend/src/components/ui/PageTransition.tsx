'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';

const pageVariants = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 30, mass: 0.8 } 
  },
  exit: { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15 } }
} as const;

const contentVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.1, duration: 0.3, ease: "easeOut" } }
} as const;

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
  skipInitial?: boolean;
}

export default function PageTransition({ 
  children, 
  className = "", 
  skipInitial = false 
}: PageTransitionProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || skipInitial && pathname === '/') {
    return <div className={className}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        className={className}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants}
        style={{ originY: 0 }}
      >
        <motion.div variants={contentVariants} className="w-full">
          {children}
        </motion.div>
      </motion.main>
    </AnimatePresence>
  );
}

export function useRevealAnimation(delay = 0) {
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { delay, duration: 0.4, ease: [0.16, 1, 0.3, 1] as any } },
    whileHover: { y: -2, transition: { duration: 0.15 } },
    whileTap: { scale: 0.98 }
  };
}
