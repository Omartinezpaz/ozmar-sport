import React from 'react';

interface OzmarIconProps extends React.SVGProps<SVGSVGElement> {
  name: keyof typeof ICON_PATHS;
  size?: number | string;
  className?: string;
  stroke?: string;
  accent?: string;
  sub?: string;
  fill?: string;
}

const ICON_PATHS = {
  logo_hexagon: (t: any) => `
    <polygon points="32,6 54,18 54,46 32,58 10,46 10,18" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="32,13 47,21.5 47,42.5 32,51 17,42.5 17,21.5" fill="${t.stroke}" opacity="0.18"/>
    <text x="32" y="36" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="13" fill="${t.stroke}">OZ</text>
    <circle cx="32" cy="32" r="2.5" fill="${t.stroke}"/>`,
  prediction: (t: any) => `
    <rect x="10" y="14" width="44" height="36" rx="5" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <line x1="10" y1="24" x2="54" y2="24" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <circle cx="20" cy="19" r="2" fill="${t.accent}"/>
    <circle cx="28" cy="19" r="2" fill="${t.accent}" opacity="0.5"/>
    <circle cx="36" cy="19" r="2" fill="${t.accent}" opacity="0.3"/>
    <polyline points="15,42 22,34 30,38 38,28 49,32" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="49" cy="32" r="3" fill="${t.accent}"/>
    <line x1="46" y1="29" x2="52" y2="28" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="49" y1="26" x2="49" y2="29" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>`,
  brain_circuit: (t: any) => `
    <ellipse cx="28" cy="30" rx="15" ry="18" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <path d="M28,12 Q36,12 38,20 Q42,20 42,26 Q46,26 46,32 Q46,40 38,40 Q36,48 28,48" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <line x1="28" y1="20" x2="28" y2="26" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <line x1="28" y1="32" x2="28" y2="38" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <circle cx="28" cy="30" r="3.5" fill="${t.stroke}"/>
    <line x1="43" y1="30" x2="54" y2="24" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="43" y1="30" x2="54" y2="30" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="43" y1="30" x2="54" y2="36" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="54" cy="24" r="2" fill="${t.accent}"/>
    <circle cx="54" cy="30" r="2" fill="${t.accent}"/>
    <circle cx="54" cy="36" r="2" fill="${t.accent}"/>`,
  field_top: (t: any) => `
    <rect x="8" y="14" width="48" height="36" rx="4" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <line x1="32" y1="14" x2="32" y2="50" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>
    <circle cx="32" cy="32" r="7" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>
    <rect x="8"  y="23" width="11" height="18" rx="2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <rect x="45" y="23" width="11" height="18" rx="2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <rect x="8"  y="27" width="5"  height="10" rx="1" fill="none" stroke="${t.stroke}" stroke-width="1" opacity="0.6"/>
    <rect x="51" y="27" width="5"  height="10" rx="1" fill="none" stroke="${t.stroke}" stroke-width="1" opacity="0.6"/>
    <circle cx="32" cy="32" r="2" fill="${t.stroke}"/>`,
  tactical_pin: (t: any) => `
    <path d="M32,10 C23,10 16,17 16,26 C16,38 32,54 32,54 C32,54 48,38 48,26 C48,17 41,10 32,10 Z" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="32" cy="26" r="6" fill="${t.stroke}" opacity="0.3"/>
    <circle cx="32" cy="26" r="3" fill="${t.stroke}"/>
    <line x1="26" y1="20" x2="38" y2="32" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    <line x1="38" y1="20" x2="26" y2="32" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`,
  ball_data: (t: any) => `
    <circle cx="32" cy="32" r="20" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <path d="M32,12 L38,20 L44,18 L44,28 L52,32 L44,36 L44,46 L38,44 L32,52 L26,44 L20,46 L20,36 L12,32 L20,28 L20,18 L26,20 Z" fill="none" stroke="${t.stroke}" stroke-width="1" opacity="0.35"/>
    <circle cx="32" cy="32" r="6" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <polyline points="22,38 28,30 32,33 36,26 42,28" fill="none" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="42" cy="28" r="2.5" fill="${t.accent}"/>`,
  shield_check: (t: any) => `
    <path d="M32,10 L52,18 L52,34 C52,44 42,52 32,54 C22,52 12,44 12,34 L12,18 Z" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M23,32 L29,38 L41,26" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  telegram_bolt: (t: any) => `
    <path d="M10,32 L54,14 L42,54 L30,42 L22,48 L22,36 Z" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <line x1="30" y1="42" x2="54" y2="14" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <polygon points="28,32 34,28 36,34 30,38" fill="${t.accent}" opacity="0.9"/>`,
  trophy_star: (t: any) => `
    <path d="M20,14 L44,14 L44,32 C44,42 38,48 32,50 C26,48 20,42 20,32 Z" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <line x1="14" y1="14" x2="20" y2="14" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="14" y1="14" x2="16" y2="26" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="44" y1="14" x2="50" y2="14" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="50" y1="14" x2="48" y2="26" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="26" y1="50" x2="38" y2="50" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="32" y1="50" x2="32" y2="56" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="24" y1="56" x2="40" y2="56" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <polygon points="32,21 33.5,26 38.5,26 34.5,29 36,34 32,31 28,34 29.5,29 25.5,26 30.5,26" fill="${t.accent}" opacity="0.9"/>`,
  globe_net: (t: any) => `
    <circle cx="32" cy="32" r="20" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <ellipse cx="32" cy="32" rx="10" ry="20" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>
    <line x1="12" y1="32" x2="52" y2="32" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>
    <line x1="13" y1="23" x2="51" y2="23" stroke="${t.stroke}" stroke-width="1" opacity="0.4"/>
    <line x1="13" y1="41" x2="51" y2="41" stroke="${t.stroke}" stroke-width="1" opacity="0.4"/>
    <circle cx="32" cy="32" r="4" fill="${t.accent}" opacity="0.8"/>`,
  league_badge: (t: any) => `
    <path d="M32,10 L38,14 L46,12 L50,20 L56,24 L54,32 L56,40 L50,44 L46,52 L38,50 L32,54 L26,50 L18,52 L14,44 L8,40 L10,32 L8,24 L14,20 L18,12 L26,14 Z" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="12" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <text x="32" y="37" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="14" fill="${t.stroke}">L</text>`,
  cup_south: (t: any) => `
    <path d="M20,14 L44,14 L41,34 C40,42 36,46 32,48 C28,46 24,42 23,34 Z" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <line x1="32" y1="48" x2="32" y2="54" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="24" y1="54" x2="40" y2="54" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M20,18 C16,18 12,22 12,26 C12,30 16,32 20,30" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <path d="M44,18 C48,18 52,22 52,26 C52,30 48,32 44,30" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <path d="M27,24 L32,18 L37,24 L35,30 L29,30 Z" fill="none" stroke="${t.accent}" stroke-width="1.5" stroke-linejoin="round"/>`,
  elimination: (t: any) => `
    <rect x="10" y="14" width="14" height="10" rx="2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <rect x="10" y="30" width="14" height="10" rx="2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <line x1="24" y1="19" x2="30" y2="25" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="24" y1="35" x2="30" y2="29" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="30" y="22" width="14" height="10" rx="2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <line x1="44" y1="27" x2="50" y2="27" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="50" y="22" width="14" height="10" rx="2" fill="none" stroke="${t.accent}" stroke-width="2"/>
    <polygon points="57,25 59,27 57,29 55,27" fill="${t.accent}"/>`,
  star_medal: (t: any) => `
    <circle cx="32" cy="36" r="16" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <polygon points="32,22 34,28 40,28 35.5,31.5 37.5,37.5 32,34 26.5,37.5 28.5,31.5 24,28 30,28" fill="${t.accent}" opacity="0.9"/>
    <line x1="26" y1="14" x2="32" y2="20" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="38" y1="14" x2="32" y2="20" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="26" y1="14" x2="38" y2="14" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>`,
  xg_graph: (t: any) => `
    <rect x="10" y="12" width="44" height="36" rx="4" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.4"/>
    <line x1="10" y1="44" x2="54" y2="44" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <rect x="16" y="30" width="8" height="14" rx="2" fill="${t.stroke}" opacity="0.4"/>
    <rect x="28" y="20" width="8" height="24" rx="2" fill="${t.stroke}" opacity="0.7"/>
    <rect x="40" y="24" width="8" height="20" rx="2" fill="${t.accent}" opacity="0.85"/>
    <text x="44" y="22" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="9" fill="${t.accent}">xG</text>`,
  value_bet: (t: any) => `
    <circle cx="32" cy="32" r="20" fill="none" stroke="${t.accent}" stroke-width="2"/>
    <path d="M22,36 L28,24 L32,30 L36,20 L42,28" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="42" cy="28" r="3.5" fill="${t.accent}"/>
    <line x1="40" y1="24" x2="46" y2="22" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="43" y1="21" x2="43" y2="25" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/>
    <text x="32" y="50" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="8" fill="${t.accent}">EV+</text>`,
  heatmap_zone: (t: any) => `
    <rect x="10" y="10" width="44" height="44" rx="4" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.4"/>
    <circle cx="38" cy="24" r="14" fill="${t.accent}" opacity="0.3"/>
    <circle cx="38" cy="24" r="9"  fill="${t.accent}" opacity="0.4"/>
    <circle cx="38" cy="24" r="5"  fill="${t.accent}" opacity="0.7"/>
    <circle cx="38" cy="24" r="2.5" fill="${t.accent}"/>
    <circle cx="22" cy="42" r="8"  fill="${t.stroke}" opacity="0.3"/>
    <circle cx="22" cy="42" r="4"  fill="${t.stroke}" opacity="0.5"/>
    <circle cx="22" cy="42" r="2"  fill="${t.stroke}"/>`,
  accuracy_ring: (t: any) => `
    <circle cx="32" cy="32" r="18" fill="none" stroke="${t.stroke}" stroke-width="5" opacity="0.2"/>
    <circle cx="32" cy="32" r="18" fill="none" stroke="${t.stroke}" stroke-width="5" stroke-dasharray="83 113" stroke-dashoffset="28" stroke-linecap="round"/>
    <text x="32" y="29" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="11" fill="${t.stroke}">73%</text>
    <text x="32" y="39" text-anchor="middle" font-family="sans-serif" font-size="7" fill="${t.sub}">precisión</text>`,
  radar_chart: (t: any) => `
    <polygon points="32,14 47.6,23 47.6,41 32,50 16.4,41 16.4,23" fill="none" stroke="${t.stroke}" stroke-width="1" opacity="0.3"/>
    <polygon points="32,23 39.8,27.5 39.8,36.5 32,41 24.2,36.5 24.2,27.5" fill="none" stroke="${t.stroke}" stroke-width="0.5" opacity="0.2"/>
    <line x1="32" y1="32" x2="32" y2="14" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <line x1="32" y1="32" x2="47.6" y2="23" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <line x1="32" y1="32" x2="47.6" y2="41" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <line x1="32" y1="32" x2="32" y2="50" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <line x1="32" y1="32" x2="16.4" y2="41" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <line x1="32" y1="32" x2="16.4" y2="23" stroke="${t.stroke}" stroke-width="0.5" opacity="0.3"/>
    <polygon points="32,18 43,26 44,39 32,46 20,38 19,25" fill="${t.stroke}" opacity="0.25" stroke="${t.stroke}" stroke-width="1.5" stroke-linejoin="round"/>`,
  radar: (t: any) => `
    <circle cx="32" cy="32" r="22" fill="none" stroke="${t.stroke}" stroke-width="2" opacity="0.2"/>
    <circle cx="32" cy="32" r="14" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.4"/>
    <circle cx="32" cy="32" r="6" fill="${t.accent}" opacity="0.8"/>
    <line x1="32" y1="10" x2="32" y2="54" stroke="${t.stroke}" stroke-width="1" opacity="0.3"/>
    <line x1="10" y1="32" x2="54" y2="32" stroke="${t.stroke}" stroke-width="1" opacity="0.3"/>
    <path d="M32,32 L48,16" stroke="${t.accent}" stroke-width="2" stroke-linecap="round">
      <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="4s" repeatCount="indefinite" />
    </path>`,
  injury_alert: (t: any) => `
    <circle cx="32" cy="18" r="8" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <line x1="32" y1="15" x2="32" y2="21" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <line x1="29" y1="18" x2="35" y2="18" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M24,26 L20,50 L26,50 L30,38 L34,38 L38,50 L44,50 L40,26" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <line x1="22" y1="36" x2="42" y2="36" stroke="${t.stroke}" stroke-width="1.5" opacity="0.5"/>
    <circle cx="52" cy="16" r="8" fill="none" stroke="#E24B4A" stroke-width="2"/>
    <line x1="49" y1="13" x2="55" y2="19" stroke="#E24B4A" stroke-width="2" stroke-linecap="round"/>
    <line x1="55" y1="13" x2="49" y2="19" stroke="#E24B4A" stroke-width="2" stroke-linecap="round"/>`,
  coach_swap: (t: any) => `
    <circle cx="20" cy="20" r="7" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <path d="M10,38 C10,30 14,26 20,26 C26,26 30,30 30,38" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <circle cx="44" cy="20" r="7" fill="none" stroke="${t.accent}" stroke-width="1.5"/>
    <path d="M34,38 C34,30 38,26 44,26 C50,26 54,30 54,38" fill="none" stroke="${t.accent}" stroke-width="1.5"/>
    <path d="M28,44 L36,44" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M32,40 L36,44 L32,48" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36,44 L28,44" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <path d="M32,40 L28,44 L32,48" fill="none" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>`,
  live_score: (t: any) => `
    <rect x="8" y="18" width="48" height="28" rx="5" fill="none" stroke="${t.stroke}" stroke-width="2"/>
    <line x1="32" y1="18" x2="32" y2="46" stroke="${t.stroke}" stroke-width="1.5" opacity="0.4"/>
    <text x="20" y="37" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="${t.stroke}">2</text>
    <text x="44" y="37" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="${t.stroke}">1</text>
    <circle cx="52" cy="14" r="5" fill="#E24B4A"/>
    <text x="52" y="17" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="6" fill="#fff">LIVE</text>`,
  plan_basic: (t: any) => `
    <circle cx="32" cy="32" r="22" fill="none" stroke="${t.stroke}" stroke-width="2" opacity="0.4"/>
    <path d="M24,44 L20,20 L32,28 L44,20 L40,44" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="24" y1="36" x2="40" y2="36" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>`,
  plan_pro: (t: any) => `
    <circle cx="32" cy="32" r="22" fill="none" stroke="${t.stroke}" stroke-width="2" opacity="0.3"/>
    <path d="M24,44 L20,20 L32,28 L44,20 L40,44" fill="none" stroke="${t.stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="24" y1="36" x2="40" y2="36" stroke="${t.stroke}" stroke-width="1.5" opacity="0.6"/>
    <polygon points="32,8 34,14 40,14 35.5,17.5 37.5,23.5 32,20 26.5,23.5 28.5,17.5 24,14 30,14" fill="${t.accent}" opacity="0.9"/>`,
  plan_elite: (t: any) => `
    <circle cx="32" cy="32" r="22" fill="${t.stroke}" opacity="0.1"/>
    <circle cx="32" cy="32" r="22" fill="none" stroke="${t.accent}" stroke-width="2"/>
    <path d="M24,44 L20,20 L32,28 L44,20 L40,44" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="24" y1="36" x2="40" y2="36" stroke="${t.accent}" stroke-width="1.5"/>
    <polygon points="32,8 34,14 40,14 35.5,17.5 37.5,23.5 32,20 26.5,23.5 28.5,17.5 24,14 30,14" fill="${t.accent}"/>
    <circle cx="32" cy="32" r="4" fill="${t.accent}" opacity="0.5"/>`,
  referral: (t: any) => `
    <circle cx="20" cy="22" r="7" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <circle cx="44" cy="22" r="7" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
    <circle cx="32" cy="42" r="7" fill="none" stroke="${t.accent}" stroke-width="2"/>
    <line x1="26" y1="26" x2="30" y2="36" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <line x1="38" y1="26" x2="34" y2="36" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <line x1="26" y1="14" x2="38" y2="14" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <text x="32" y="45" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="8" fill="${t.accent}">+</text>`,
  analytics: (t: any) => `
    <rect x="8" y="8" width="48" height="48" rx="6" fill="none" stroke="${t.stroke}" stroke-width="1.5" opacity="0.2"/>
    <path d="M12,48 L52,48" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M12,48 L12,12" stroke="${t.stroke}" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
    <rect x="16" y="32" width="6" height="16" rx="1" fill="${t.stroke}" opacity="0.5"/>
    <rect x="26" y="22" width="6" height="26" rx="1" fill="${t.stroke}" opacity="0.8"/>
    <rect x="36" y="14" width="6" height="34" rx="1" fill="${t.accent}"/>
    <rect x="46" y="28" width="6" height="20" rx="1" fill="${t.stroke}" opacity="0.6"/>
    <circle cx="52" cy="12" r="3" fill="${t.accent}" opacity="0.5">
      <animate attributeName="opacity" values="0.2;1;0.2" dur="3s" repeatCount="indefinite" />
    </circle>
    <path d="M16,28 L28,18 L38,22 L48,10" fill="none" stroke="${t.accent}" stroke-width="2" stroke-dasharray="4 2" opacity="0.6"/>`,
};

export const OzmarIcon = ({ 
  name, 
  size = 24, 
  className = "", 
  stroke = "#1D9E75", 
  accent = "#EF9F27",
  sub = "#8a96a8",
  ...props 
}: OzmarIconProps) => {
  const builder = ICON_PATHS[name];
  if (!builder) return null;

  const theme = { stroke, accent, sub };
  
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      dangerouslySetInnerHTML={{ __html: builder(theme) }}
      {...props}
    />
  );
};
