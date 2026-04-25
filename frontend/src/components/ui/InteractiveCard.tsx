'use client';
import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface InteractiveCardProps extends Omit<HTMLMotionProps<"div">, 'children'> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'bordered' | 'glass';
  hoverScale?: number;
  whileTapScale?: number;
  className?: string;
}

const variants = {
  default: { rest: { boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)" }, hover: { boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)", y: -2 } },
  elevated: { rest: { boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }, hover: { boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)", y: -4 } },
  bordered: { rest: { borderColor: "rgb(30 41 59)" }, hover: { borderColor: "rgb(59 130 246)" } },
  glass: { rest: { backdropFilter: "blur(8px)", backgroundColor: "rgba(17, 24, 39, 0.6)" }, hover: { backdropFilter: "blur(12px)", backgroundColor: "rgba(17, 24, 39, 0.8)" } }
};

export default function InteractiveCard({ children, variant = 'default', hoverScale = 1.02, whileTapScale = 0.98, className = "", ...props }: InteractiveCardProps) {
  const variantStyles = variants[variant];
  return (
    <motion.div className={`rounded-2xl border transition-colors ${className}`}
      whileHover={{ ...variantStyles.hover, scale: hoverScale, transition: { type: "spring", stiffness: 400, damping: 15 } }}
      whileTap={{ scale: whileTapScale }} initial={variantStyles.rest} animate={variantStyles.rest} {...props}>
      {children}
    </motion.div>
  );
}

const Pick = ({ children, className = "", ...props }: any) => (
  <InteractiveCard variant="glass" hoverScale={1.01} className={`border-slate-800 ${className}`} {...props}>{children}</InteractiveCard>
);
Pick.displayName = 'InteractiveCard.Pick';
InteractiveCard.Pick = Pick;

const Stats = ({ children, className = "", ...props }: any) => (
  <InteractiveCard variant="elevated" className={`bg-slate-900/50 ${className}`} {...props}>{children}</InteractiveCard>
);
Stats.displayName = 'InteractiveCard.Stats';
InteractiveCard.Stats = Stats;
