'use client';
import { motion } from 'framer-motion';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  animation?: 'pulse' | 'shimmer' | 'fade';
}

export default function SkeletonShimmer({ 
  className = "", 
  variant = 'rectangular',
  animation = 'shimmer'
}: SkeletonProps) {
  const baseClasses = "bg-slate-800/50";
  const variantClasses = {
    text: "h-4 w-full rounded",
    circular: "h-12 w-12 rounded-full",
    rectangular: "h-32 w-full rounded-lg",
    rounded: "h-24 w-full rounded-2xl"
  };

  if (animation === 'pulse') {
    return (
      <motion.div
        className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
    );
  }

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className} relative overflow-hidden`}>
      <motion.div
        className="absolute inset-0 -translate-x-full"
        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)" }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

const Card = ({ ...props }) => (
  <SkeletonShimmer variant="rounded" className="h-48" {...props} />
);
Card.displayName = 'SkeletonShimmer.Card';
SkeletonShimmer.Card = Card;

const Text = ({ lines = 3, ...props }) => (
  <div className="space-y-3">
    {[...Array(lines)].map((_, i) => (
      <SkeletonShimmer key={i} variant="text" className={i === lines - 1 ? "w-3/4" : "w-full"} {...props} />
    ))}
  </div>
);
Text.displayName = 'SkeletonShimmer.Text';
SkeletonShimmer.Text = Text;
