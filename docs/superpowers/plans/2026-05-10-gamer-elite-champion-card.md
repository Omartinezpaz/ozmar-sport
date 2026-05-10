# Gamer Elite Champion Card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a high-performance, visually immersive "Gamer Elite" champion visualization with tiered logic, animated decoding effects, and 3D interactions.

**Architecture:** 
- Refactor `WorldCupWinnerCard.tsx` to use dynamic props for stats and probability.
- Implement a custom hook for the "Text Decoding" reveal effect.
- Add 3D Tilt physics using Framer Motion's `useMotionValue` and `useSpring`.
- Orchestrate tiered visual styles (Emerald, Amber, Rose) based on victory probability.

**Tech Stack:** Next.js 14, Framer Motion, Tailwind CSS, Lucide React, canvas-confetti.

---

### Task 1: Type Definitions and Prop Refactor

**Files:**
- Modify: `d:/OZMAR-SPORT-DEPORTES/ozmar-sport/frontend/src/components/worldcup/WorldCupWinnerCard.tsx`

- [ ] **Step 1: Update interface and calculate Tier**
Update the `WorldCupWinnerCardProps` and add a helper to determine the tier.

```typescript
// Add to types
export type WinnerTier = 'Elite' | 'Legendary' | 'Contender';

interface WorldCupWinnerCardProps {
  winner: WC_Team | null;
  winProbability?: number;
  technicalStats?: {
    elo: number;
    avgXG: number;
    confidence: number;
  };
  dark?: boolean;
}

// Inside component:
const getTier = (prob: number): WinnerTier => {
  if (prob > 80) return 'Elite';
  if (prob >= 65) return 'Legendary';
  return 'Contender';
};

const tier = getTier(winProbability || 84.2);
```

- [ ] **Step 2: Define Tier Styles**
Create a mapping for colors and effects based on the tier.

```typescript
const tierStyles = {
  Elite: {
    primary: 'emerald-500',
    accent: 'emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    confetti: ['#10b981', '#ffffff', '#064e3b'],
    glow: 'bg-emerald-500/10'
  },
  Legendary: {
    primary: 'amber-500',
    accent: 'amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    confetti: ['#f59e0b', '#ffffff', '#78350f'],
    glow: 'bg-amber-500/10'
  },
  Contender: {
    primary: 'rose-500',
    accent: 'rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    confetti: ['#f43f5e', '#ffffff', '#881337'],
    glow: 'bg-rose-500/10'
  }
};
```

### Task 2: Implement 3D Tilt Interaction

**Files:**
- Modify: `d:/OZMAR-SPORT-DEPORTES/ozmar-sport/frontend/src/components/worldcup/WorldCupWinnerCard.tsx`

- [ ] **Step 1: Add Motion Values for Tilt**
Implement mouse tracking for the 3D effect.

```typescript
const x = useMotionValue(0);
const y = useMotionValue(0);

const mouseXSpring = useSpring(x);
const mouseYSpring = useSpring(y);

const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  const xPct = mouseX / width - 0.5;
  const yPct = mouseY / height - 0.5;
  x.set(xPct);
  y.set(yPct);
};

const handleMouseLeave = () => {
  x.set(0);
  y.set(0);
};
```

- [ ] **Step 2: Apply styles to the main motion.div**

### Task 3: Text Decoding Effect Hook

**Files:**
- Create: `d:/OZMAR-SPORT-DEPORTES/ozmar-sport/frontend/src/hooks/useTextDecode.ts`

- [ ] **Step 1: Create the hook**
Implement a specialized hook for the terminal-style reveal.

```typescript
import { useState, useEffect } from 'react';

export const useTextDecode = (text: string, duration: number = 800) => {
  const [displayText, setDisplayText] = useState('');
  const chars = '!<>-_\\/[]{}—=+*^?#________';

  useEffect(() => {
    let frame = 0;
    const totalFrames = 30;
    const interval = duration / totalFrames;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      
      const scrambled = text.split('').map((char, i) => {
        if (char === ' ') return ' ';
        if (progress > (i / text.length)) return char;
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');

      setDisplayText(scrambled);

      if (frame >= totalFrames) {
        setDisplayText(text);
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [text, duration]);

  return displayText;
};
```

### Task 4: UI Assembly and Dynamic Theming

**Files:**
- Modify: `d:/OZMAR-SPORT-DEPORTES/ozmar-sport/frontend/src/components/worldcup/WorldCupWinnerCard.tsx`

- [ ] **Step 1: Integrate useTextDecode**
- [ ] **Step 2: Update colors throughout the component**
Replace hardcoded `emerald-500` etc. with `tierStyles[tier].primary`.
- [ ] **Step 3: Update Confetti logic**
Use `tierStyles[tier].confetti` in the `confetti` call.

### Task 5: Verification and Polish

- [ ] **Step 1: Check TypeScript**
Run `npx tsc --noEmit` on the frontend.
- [ ] **Step 2: Verify Responsive Layout**
Ensure stats stack correctly on mobile.
- [ ] **Step 3: Test different probabilities**
Manually set `winProbability` to 90 (Elite), 75 (Legendary), and 50 (Contender) to verify themes.
