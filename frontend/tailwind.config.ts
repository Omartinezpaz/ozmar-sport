import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Bebas Neue", "sans-serif"],
        heading: ["var(--font-heading)", "Barlow", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
        bebas: ["var(--font-bebas)", "Bebas Neue", "sans-serif"],
        barlow: ["var(--font-barlow)", "Barlow", "sans-serif"],
        "barlow-condensed": ["var(--font-barlow-condensed)", "Barlow Condensed", "sans-serif"],
      },
      
      /* ═══════════════════════════════════════════
         OZMAR SPORT — COLOR PALETTE (HSL + Fixed)
         Compatible con shadcn/ui + modo oscuro
      ═══════════════════════════════════════════ */
      colors: {
        // shadcn/ui base (HSL variables)
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",        
          foreground: "hsl(var(--primary-foreground))",
          10: "hsl(var(--primary) / 0.08)",       
          20: "hsl(var(--primary) / 0.15)",
          dark: "hsl(161 70% 35%)",              
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        
        // Zen Elite Design System (New Specification)
        ozmar: {
          primary: {
            DEFAULT: '#1D9E75',
            light: '#34D399',
            dark: '#0F6E56',
            glow: 'rgba(29, 158, 117, 0.3)'
          },
          surface: {
            primary: '#FFFFFF',
            secondary: '#F8FAFC',
            tertiary: '#F1F5F9',
            elevated: '#FFFFFF',
          },
          text: {
            primary: '#0F172A',
            secondary: '#334155',
            tertiary: '#64748B',
            muted: '#94A3B8',
          },
          status: {
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            info: '#3B82F6',
            live: '#DC2626',
          },
          border: {
            light: '#E2E8F0',
            DEFAULT: '#CBD5E1',
            dark: '#94A3B8',
          }
        },
        
        // Legacy aliases
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
      },
      
      /* ═══════════════════════════════════════════
         OZMAR SPORT — SHADOWS (Pristine Style)
         Sutiles en modo claro, profundas en hover
      ═══════════════════════════════════════════ */
      boxShadow: {
        // Tailwind defaults
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        
        // Ozmar Pristine shadows (HSL-aware via CSS vars fallback)
        "oz-sm": "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
        "oz-md": "0 4px 12px rgba(15,23,42,0.08), 0 2px 4px rgba(15,23,42,0.05)",
        "oz-lg": "0 8px 24px rgba(15,23,42,0.10), 0 4px 8px rgba(15,23,42,0.06)",
        "oz-xl": "0 20px 48px rgba(15,23,42,0.12), 0 8px 16px rgba(15,23,42,0.06)",
        
        // Colored shadows for cards/buttons
        "oz-primary": "0 8px 24px rgba(59, 130, 246, 0.15)",
        "oz-primary-xl": "0 20px 48px rgba(59, 130, 246, 0.20)",
        "oz-slate": "0 8px 24px rgba(15, 23, 42, 0.05)",
      },
      
      /* ═══════════════════════════════════════════
         BORDER RADIUS — Elite Scale
      ═══════════════════════════════════════════ */
      borderRadius: {
        // shadcn base
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        
        // Ozmar Elite scale (for cards, buttons, inputs)
        "oz-sm": "8px",
        "oz-md": "12px",
        "oz-lg": "16px",
        "oz-xl": "24px",
        "oz-2xl": "32px",
        "oz-3xl": "40px",
      },
      
      /* ═══════════════════════════════════════════
         ANIMATIONS — Performance Optimized
      ═══════════════════════════════════════════ */
      animation: {
        // shadcn/Tailwind defaults
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        
        // Ozmar custom animations
        "fade-in-once": "fadeInOnce 0.3s ease-out forwards",
        "slide-up": "slideUp 0.4s ease-out",
        "blink": "blink 1s infinite",
        "ticker-move": "tickerMove 40s linear infinite",
        "scanline": "scanline 8s linear infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
      },
      
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInOnce: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        tickerMove: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        scanline: {
          "0%": { top: "0" },
          "100%": { top: "100%" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(29, 158, 117, 0.3)" },
          "50%": { boxShadow: "0 0 0 12px rgba(29, 158, 117, 0)" },
        },
      },
      
      /* ═══════════════════════════════════════════
         UTILITIES — Ozmar Specific
      ═══════════════════════════════════════════ */
      backgroundImage: {
        "oz-grid": "linear-gradient(to right, rgba(29,158,117,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(29,158,117,0.03) 1px, transparent 1px)",
        "oz-radial": "radial-gradient(ellipse at top right, rgba(29,158,117,0.05), transparent 60%)",
        "oz-gradient-primary": "linear-gradient(135deg, hsl(var(--primary)), #39e87a)",
      },
    },
  },
  plugins: [],
};

export default config;
