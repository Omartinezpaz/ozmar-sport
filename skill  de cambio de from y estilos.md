# 🎨 Análisis de Estilos y Sistema de Diseño "Zen Elite" para Ozmar Sport

He analizado las 6 plataformas líderes en estadísticas de fútbol. Aquí tienes el **Sistema de Diseño Completo** basado en las mejores prácticas del mercado:

---

## 📊 Análisis Comparativo de Referencias

### 🔍 Patrones Comunes Exitosos

| Plataforma | Fortaleza Principal | Patrón a Copiar |
|------------|-------------------|-----------------|
| **FootyStats** | Densidad de datos sin saturar | Cards modulares con métricas clave visibles |
| **MakeYourStats** | Visualización limpia | Uso de espacios en blanco + jerarquía tipográfica |
| **Transfermarkt** | Navegación masiva | Sidebar colapsable + breadcrumbs claros |
| **FutbolPulso** | Velocidad de carga | Skeletons + lazy loading inteligente |
| **ValueStats** | Contexto accionable | Tooltips explicativos + "¿Por qué importa?" |
| **RedScores** | Mobile-first | Touch targets grandes + scroll horizontal suave |

---

## 🏗️ Sistema de Diseño "Ozmar Sport v2.0"

### 1️⃣ **Paleta de Colores Actualizada** (Basada en FootyStats + MakeYourStats)

```typescript
// frontend/src/lib/theme.ts
export const ozmarTheme = {
  // Colores principales (manteniendo tu identidad)
  primary: {
    DEFAULT: '#1D9E75',      // Verde Ozmar
    light: '#34D399',        // Para hovers
    dark: '#0F6E56',         // Para textos importantes
    glow: 'rgba(29, 158, 117, 0.3)'
  },
  
  // Superficies (inspirado en MakeYourStats - limpio)
  surface: {
    primary: '#FFFFFF',
    secondary: '#F8FAFC',    // Fondo de página
    tertiary: '#F1F5F9',     // Cards secundarias
    elevated: '#FFFFFF',     // Cards con sombra
  },
  
  // Texto (jerarquía clara como Transfermarkt)
  text: {
    primary: '#0F172A',      // Títulos (casi negro)
    secondary: '#334155',    // Body text
    tertiary: '#64748B',     // Descripciones
    muted: '#94A3B8',        // Placeholders
  },
  
  // Estados semánticos (como FootyStats - intuitivos)
  status: {
    success: '#10B981',      // Victorias/goles
    warning: '#F59E0B',      // Empates/alertas
    danger: '#EF4444',       // Derrotas/errores
    info: '#3B82F6',         // Info general
    live: '#DC2626',         // En vivo (rojo pulsante)
  },
  
  // Bordes y separadores (sutiles como ValueStats)
  border: {
    light: '#E2E8F0',
    DEFAULT: '#CBD5E1',
    dark: '#94A3B8',
  }
}
```

---

### 2️⃣ **Tipografía Escalable** (Inspirado en Transfermarkt + FootyStats)

```css
/* frontend/src/app/globals.css */

/* Fuentes principales */
:root {
  --font-display: 'Bebas Neue', sans-serif;      /* Títulos grandes */
  --font-heading: 'Barlow', sans-serif;          /* Subtítulos */
  --font-body: 'Inter', sans-serif;              /* Body text (nuevo!) */
  --font-mono: 'JetBrains Mono', monospace;      /* Datos técnicos */
}

/* Escala tipográfica responsive */
.text-h1 {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 5vw, 4rem);
  line-height: 1;
  letter-spacing: -0.02em;
  font-weight: 900;
}

.text-h2 {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  line-height: 1.1;
  letter-spacing: -0.01em;
  font-weight: 700;
}

.text-body-lg {
  font-family: var(--font-body);
  font-size: 1.125rem;
  line-height: 1.6;
  color: var(--text-secondary);
}

.text-body-sm {
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--text-tertiary);
}

/* Datos numéricos (como FootyStats) */
.text-stat {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary);
  letter-spacing: -0.02em;
}
```

---

### 3️⃣ **Sistema de Cards Modular** (Basado en ValueStats + RedScores)

```tsx
// frontend/src/components/ui/DataCard.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface DataCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    direction: 'up' | 'down'
    label: string
  }
  icon?: React.ReactNode
  variant?: 'default' | 'highlight' | 'compact'
  className?: string
}

export function DataCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = 'default',
  className
}: DataCardProps) {
  const variants = {
    default: 'bg-white border border-border-light',
    highlight: 'bg-primary/5 border-2 border-primary',
    compact: 'bg-surface-tertiary border-none'
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={cn(
        'rounded-2xl p-6 transition-all duration-200',
        variants[variant],
        className
      )}
    >
      {/* Header con icono */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-muted uppercase tracking-wider">
          {title}
        </h3>
        {icon && (
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            {icon}
          </div>
        )}
      </div>

      {/* Valor principal */}
      <div className="text-3xl font-display font-bold text-primary mb-1">
        {value}
      </div>

      {/* Subtítulo o tendencia */}
      {subtitle && !trend && (
        <p className="text-sm text-tertiary">{subtitle}</p>
      )}

      {trend && (
        <div className={cn(
          'flex items-center gap-1 text-sm font-bold',
          trend.direction === 'up' ? 'text-success' : 'text-danger'
        )}>
          {trend.direction === 'up' ? '↑' : '↓'}
          {trend.value}% {trend.label}
        </div>
      )}
    </motion.div>
  )
}
```

---

### 4️⃣ **Tablas de Datos Inteligentes** (Como FootyStats + Transfermarkt)

```tsx
// frontend/src/components/ui/DataTable.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Column {
  key: string
  header: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  render?: (value: any, row: any) => React.ReactNode
}

interface DataTableProps {
  columns: Column[]
  data: any[]
  onRowClick?: (row: any) => void
  stickyHeader?: boolean
}

export function DataTable({
  columns,
  data,
  onRowClick,
  stickyHeader = true
}: DataTableProps) {
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1
    }
    return 0
  })

  return (
    <div className="overflow-x-auto rounded-2xl border border-border-light bg-white">
      <table className="w-full">
        <thead className={cn(
          'bg-surface-secondary',
          stickyHeader && 'sticky top-0 z-10'
        )}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && setSortConfig({
                  key: col.key,
                  direction: sortConfig?.key === col.key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
                })}
                className={cn(
                  'px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right',
                  col.sortable && 'cursor-pointer hover:text-primary transition-colors'
                )}
              >
                <div className="flex items-center gap-1">
                  {col.header}
                  {col.sortable && sortConfig?.key === col.key && (
                    <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-light">
          <AnimatePresence>
            {sortedData.map((row, idx) => (
              <motion.tr
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => onRowClick?.(row)}
                className="hover:bg-primary/5 transition-colors cursor-pointer"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-sm text-secondary',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right'
                    )}
                  >
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  )
}
```

---

### 5️⃣ **Navegación Inteligente** (Como Transfermarkt + MakeYourStats)

```tsx
// frontend/src/components/layout/Sidebar.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface NavItem {
  icon: React.ReactNode
  label: string
  href: string
  badge?: number
  children?: NavItem[]
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>([])

  const navItems: NavItem[] = [
    {
      icon: '📊',
      label: 'Dashboard',
      href: '/dashboard',
    },
    {
      icon: '⚽',
      label: 'Partidos',
      href: '/matches',
      children: [
        { label: 'En Vivo', href: '/matches/live', badge: 3 },
        { label: 'Hoy', href: '/matches/today' },
        { label: 'Calendario', href: '/matches/calendar' },
      ]
    },
    // ... más items
  ]

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 280 }}
      className="h-screen bg-white border-r border-border-light flex flex-col"
    >
      {/* Header con toggle */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border-light">
        {!collapsed && <span className="font-display text-2xl font-bold text-primary">OZMAR</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 hover:bg-surface-secondary rounded-lg transition-colors"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <div key={item.href}>
            <a
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary/5 transition-colors group"
            >
              <span className="text-xl">{item.icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 font-bold text-secondary text-sm">
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="bg-danger text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </a>

            {/* Submenú expandible */}
            {!collapsed && item.children && (
              <div className="ml-8 mt-1 space-y-1">
                {item.children.map((child) => (
                  <a
                    key={child.href}
                    href={child.href}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-tertiary hover:text-primary hover:bg-primary/5 transition-colors"
                  >
                    {child.label}
                    {child.badge && (
                      <span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {child.badge}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </motion.aside>
  )
}
```

---

### 6️⃣ **Componentes Específicos para Fútbol**

#### A. **Live Match Card** (Como FootyStats + RedScores)

```tsx
// frontend/src/components/matches/LiveMatchCard.tsx
export function LiveMatchCard({ match }: { match: Match }) {
  return (
    <div className="bg-white border border-border-light rounded-2xl p-4 hover:shadow-lg transition-shadow">
      {/* Header: Liga + Estado */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted uppercase">
            {match.competition}
          </span>
          {match.status === 'live' && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-danger bg-danger/10 px-2 py-0.5 rounded-full animate-pulse">
              <span className="w-1.5 h-1.5 bg-danger rounded-full" />
              {match.minute}'
            </span>
          )}
        </div>
      </div>

      {/* Equipos y Score */}
      <div className="flex items-center justify-between mb-4">
        <TeamInfo team={match.home} align="left" />
        
        <div className="flex flex-col items-center">
          <div className="text-3xl font-display font-bold text-primary">
            {match.homeScore} - {match.awayScore}
          </div>
          {match.status === 'live' && (
            <div className="text-[10px] font-bold text-muted mt-1">
              {match.minute}'
            </div>
          )}
        </div>

        <TeamInfo team={match.away} align="right" />
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border-light">
        <StatItem label="Posesión" value={`${match.homePossession}%`} />
        <StatItem label="Tiros" value={match.homeShots} />
        <StatItem label="xG" value={match.homeXG?.toFixed(2)} />
      </div>
    </div>
  )
}
```

#### B. **Player Stat Badge** (Como Transfermarkt)

```tsx
// frontend/src/components/players/StatBadge.tsx
export function StatBadge({ label, value, trend }: StatBadgeProps) {
  const getColor = (val: number) => {
    if (val >= 80) return 'bg-success text-white'
    if (val >= 60) return 'bg-primary text-white'
    if (val >= 40) return 'bg-warning text-white'
    return 'bg-muted text-white'
  }

  return (
    <div className="flex flex-col items-center">
      <div className={cn(
        'w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm',
        getColor(value)
      )}>
        {value}
      </div>
      <span className="text-[10px] font-bold text-muted mt-1 uppercase">
        {label}
      </span>
      {trend && (
        <span className={cn(
          'text-[9px] font-bold',
          trend > 0 ? 'text-success' : 'text-danger'
        )}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
  )
}
```

---

## 📱 **Responsive Design System**

```typescript
// frontend/src/lib/responsive.ts
export const breakpoints = {
  sm: 640,   // Móvil grande
  md: 768,   // Tablet
  lg: 1024,  // Desktop pequeño
  xl: 1280,  // Desktop
  '2xl': 1536 // Desktop grande
}

// Hooks para detectar breakpoint
export function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState('mobile')
  
  useEffect(() => {
    const update = () => {
      const width = window.innerWidth
      if (width < breakpoints.sm) setBreakpoint('mobile')
      else if (width < breakpoints.md) setBreakpoint('sm')
      else if (width < breakpoints.lg) setBreakpoint('md')
      else if (width < breakpoints.xl) setBreakpoint('lg')
      else setBreakpoint('xl')
    }
    
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  
  return breakpoint
}
```

---

## 🎯 **Checklist de Implementación**

```markdown
## Fase 1: Fundamentos (Semana 1)
- [ ] Actualizar `globals.css` con nueva paleta y tipografía
- [ ] Crear componentes base: `DataCard`, `DataTable`, `StatBadge`
- [ ] Implementar `Sidebar` colapsable
- [ ] Migrar 3 páginas críticas (Dashboard, Matches, Predictions)

## Fase 2: Componentes Específicos (Semana 2)
- [ ] `LiveMatchCard` con animaciones en vivo
- [ ] `PlayerStatGrid` para perfiles de jugador
- [ ] `CompetitionTable` para clasificaciones
- [ ] `PredictionCard` con análisis IA integrado

## Fase 3: Optimización (Semana 3)
- [ ] Skeletons para todas las cards
- [ ] Lazy loading en tablas largas
- [ ] Touch targets ≥44px en móvil
- [ ] Validar Lighthouse ≥90 en Performance
```

---

## 🚀 **Próximos Pasos Inmediatos**

1.  **Hoy**: Copiar el archivo `theme.ts` y actualizar `globals.css`
2.  **Mañana**: Crear `DataCard.tsx` y migrar el Dashboard Financiero
3.  **Esta semana**: Implementar `DataTable` y migrar clasificaciones

> 💡 **Pro Tip**: Usa Figma o Storybook para documentar cada componente antes de implementarlo. Esto acelera el desarrollo en equipo.

# 🎨 Análisis de Interfaces de Estadísticas - Implementación para Ozmar Sport

Excelente referencia. Estas imágenes muestran patrones de diseño probados en estadísticas deportivas. Voy a crear componentes **exactos** basados en estos patrones para Ozmar Sport.

---

## 📊 Desglose de Componentes Clave

### 1️⃣ **Stat Cards con Gradientes (Estilo FootyStats)**

```tsx
// frontend/src/components/stats/StatCardGradient.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import Image from 'next/image'

interface StatCardProps {
  title: string
  icon: string
  gradient: 'red' | 'blue' | 'green' | 'purple'
  players: Array<{
    rank: number
    name: string
    team: string
    value: string | number
    photo?: string
    teamLogo?: string
  }>
}

const gradients = {
  red: 'from-red-600 to-red-700',
  blue: 'from-blue-600 to-blue-700',
  green: 'from-emerald-600 to-emerald-700',
  purple: 'from-purple-600 to-purple-700'
}

export function StatCardGradient({ title, icon, gradient, players }: StatCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-200"
    >
      {/* Header con gradiente */}
      <div className={cn(
        "bg-gradient-to-br", gradients[gradient],
        "p-4 flex items-center justify-between text-white"
      )}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{icon}</span>
          <h3 className="font-display text-xl font-bold">{title}</h3>
        </div>
        <div className="text-4xl opacity-20">⚽</div>
      </div>

      {/* Lista de jugadores */}
      <div className="divide-y divide-slate-100">
        {players.map((player, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors",
              index === 0 && "bg-gradient-to-r from-primary/10 to-transparent"
            )}
          >
            {/* Rank */}
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
              index === 0 ? "bg-primary text-white" :
              index === 1 ? "bg-slate-300 text-slate-700" :
              index === 2 ? "bg-amber-600 text-white" :
              "bg-slate-100 text-slate-600"
            )}>
              {player.rank}
            </div>

            {/* Foto */}
            {player.photo ? (
              <Image 
                src={player.photo} 
                alt={player.name}
                width={40}
                height={40}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-200" />
            )}

            {/* Info jugador */}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900 text-sm truncate">
                {player.name}
              </p>
              <div className="flex items-center gap-2">
                {player.teamLogo && (
                  <Image 
                    src={player.teamLogo} 
                    alt={player.team}
                    width={16}
                    height={16}
                  />
                )}
                <span className="text-xs text-slate-500">{player.team}</span>
              </div>
            </div>

            {/* Valor */}
            <div className={cn(
              "text-right",
              index === 0 ? "text-primary" : "text-slate-700"
            )}>
              <p className="text-2xl font-display font-bold">
                {player.value}
              </p>
              {index === 0 && (
                <p className="text-[10px] text-slate-500 uppercase font-bold">
                  Líder
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-100 text-center">
        <button className="text-xs font-bold text-primary hover:text-primary-dark uppercase tracking-wider">
          Ver más →
        </button>
      </div>
    </motion.div>
  )
}
```

---

### 2️⃣ **Formación Táctica Interactiva**

```tsx
// frontend/src/components/tactics/FormationBuilder.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Player {
  id: string
  name: string
  position: 'GK' | 'DEF' | 'MID' | 'FWD'
  x: number // porcentaje 0-100
  y: number // porcentaje 0-100
  photo?: string
  rating?: number
}

const formationPositions = {
  '4-3-3': [
    { id: 'gk1', name: 'Portero', position: 'GK' as const, x: 50, y: 90 },
    { id: 'def1', name: 'Lateral Izq', position: 'DEF' as const, x: 15, y: 70 },
    { id: 'def2', name: 'Central 1', position: 'DEF' as const, x: 38, y: 75 },
    { id: 'def3', name: 'Central 2', position: 'DEF' as const, x: 62, y: 75 },
    { id: 'def4', name: 'Lateral Der', position: 'DEF' as const, x: 85, y: 70 },
    { id: 'mid1', name: 'Medio Izq', position: 'MID' as const, x: 25, y: 45 },
    { id: 'mid2', name: 'Medio Centro', position: 'MID' as const, x: 50, y: 40 },
    { id: 'mid3', name: 'Medio Der', position: 'MID' as const, x: 75, y: 45 },
    { id: 'fwd1', name: 'Extremo Izq', position: 'FWD' as const, x: 15, y: 15 },
    { id: 'fwd2', name: 'Delantero', position: 'FWD' as const, x: 50, y: 10 },
    { id: 'fwd3', name: 'Extremo Der', position: 'FWD' as const, x: 85, y: 15 },
  ]
}

export function FormationBuilder() {
  const [selectedFormation, setSelectedFormation] = useState('4-3-3')
  const players = formationPositions['4-3-3' as keyof typeof formationPositions]

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-2xl font-bold text-slate-900">
          Mejor XI de la Jornada
        </h3>
        <select 
          value={selectedFormation}
          onChange={(e) => setSelectedFormation(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="4-3-3">4-3-3</option>
          <option value="4-4-2">4-4-2</option>
          <option value="3-5-2">3-5-2</option>
        </select>
      </div>

      {/* Campo */}
      <div className="relative bg-gradient-to-b from-emerald-50 to-emerald-100 rounded-xl border-2 border-emerald-300 aspect-[3/4] mb-6">
        {/* Líneas del campo */}
        <div className="absolute inset-0">
          {/* Línea central */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-emerald-300" />
          {/* Círculo central */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-emerald-300" />
          {/* Área */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-16 border-2 border-emerald-300 border-t-0" />
        </div>

        {/* Jugadores */}
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="absolute flex flex-col items-center"
            style={{ 
              left: `${player.x}%`, 
              top: `${player.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-white border-2 border-primary shadow-lg flex items-center justify-center">
                {player.photo ? (
                  <img src={player.photo} alt={player.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-xs font-bold text-slate-400">?</span>
                )}
              </div>
              {player.rating && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
                  {player.rating}
                </div>
              )}
            </div>
            <span className="mt-1 text-[10px] font-bold text-slate-700 whitespace-nowrap bg-white/80 px-2 py-0.5 rounded">
              {player.name}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Leyenda */}
      <div className="grid grid-cols-3 gap-4 text-center text-sm">
        <div className="flex items-center justify-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-slate-600">Titular</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-slate-600">Capitán</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600">MVP</span>
        </div>
      </div>
    </div>
  )
}
```

---

### 3️⃣ **Tabla de Estadísticas Detallada**

```tsx
// frontend/src/components/stats/DetailedStatsTable.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpDown, Search } from 'lucide-react'

interface Column {
  key: string
  header: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: string
}

interface DetailedStatsTableProps {
  columns: Column[]
  data: any[]
  highlightTop?: number
}

export function DetailedStatsTable({ 
  columns, 
  data, 
  highlightTop = 3 
}: DetailedStatsTableProps) {
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc' | 'desc'} | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0
    const aValue = a[sortConfig.key]
    const bValue = b[sortConfig.key]
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const filteredData = sortedData.filter(row => 
    Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar jugador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && setSortConfig({
                    key: col.key,
                    direction: sortConfig?.key === col.key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
                  })}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-600',
                    col.sortable && 'cursor-pointer hover:text-primary transition-colors'
                  )}
                  style={{ width: col.width }}
                >
                  <div className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <ArrowUpDown size={14} className={cn(
                        sortConfig?.key === col.key && 'text-primary'
                      )} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredData.map((row, index) => (
              <motion.tr
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.03 }}
                className={cn(
                  'hover:bg-primary/5 transition-colors',
                  index < highlightTop && 'bg-gradient-to-r from-primary/5 to-transparent'
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-sm',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right',
                      index < highlightTop && 'font-bold text-primary'
                    )}
                  >
                    {col.key === 'rank' && (
                      <div className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                        index === 0 ? 'bg-primary text-white' :
                        index === 1 ? 'bg-slate-300 text-slate-700' :
                        index === 2 ? 'bg-amber-600 text-white' :
                        'bg-slate-100 text-slate-600'
                      )}>
                        {row[col.key]}
                      </div>
                    )}
                    {col.key !== 'rank' && row[col.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <p className="text-xs text-slate-500 text-center">
          Mostrando {filteredData.length} de {data.length} jugadores
        </p>
      </div>
    </div>
  )
}
```

---

### 4️⃣ **Componente de Pases Precisos (Estilo Cards)**

```tsx
// frontend/src/components/stats/PrecisionCard.tsx
'use client'

import { motion } from 'framer-motion'

interface PrecisionCardProps {
  title: string
  icon: string
  player: {
    name: string
    team: string
    value: number
    total?: number
    photo?: string
  }
  rank: number
  trend?: number
}

export function PrecisionCard({ title, icon, player, rank, trend }: PrecisionCardProps) {
  const percentage = player.total ? (player.value / player.total * 100) : player.value
  
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <h4 className="font-display font-bold text-slate-900">{title}</h4>
        </div>
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
          rank === 1 ? "bg-primary text-white" :
          rank === 2 ? "bg-slate-300 text-slate-700" :
          rank === 3 ? "bg-amber-600 text-white" :
          "bg-slate-100 text-slate-600"
        )}>
          {rank}
        </div>
      </div>

      {/* Player Info */}
      <div className="flex items-center gap-3 mb-4">
        {player.photo ? (
          <img src={player.photo} alt={player.name} className="w-12 h-12 rounded-full object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-slate-200" />
        )}
        <div className="flex-1">
          <p className="font-bold text-slate-900 text-sm">{player.name}</p>
          <p className="text-xs text-slate-500">{player.team}</p>
        </div>
      </div>

      {/* Stat Value */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-display font-bold text-primary">
            {percentage.toFixed(1)}%
          </p>
          {player.total && (
            <p className="text-xs text-slate-500 mt-1">
              {player.value} de {player.total} pases
            </p>
          )}
        </div>
        {trend && (
          <div className={cn(
            "flex items-center gap-1 text-sm font-bold",
            trend > 0 ? "text-emerald-600" : "text-red-600"
          )}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full"
        />
      </div>
    </motion.div>
  )
}
```

---

## 📱 **Página de Ejemplo Completa**

```tsx
// frontend/src/app/[locale]/stats/page.tsx
'use client'

import { StatCardGradient } from '@/components/stats/StatCardGradient'
import { FormationBuilder } from '@/components/tactics/FormationBuilder'
import { DetailedStatsTable } from '@/components/stats/DetailedStatsTable'
import { PrecisionCard } from '@/components/stats/PrecisionCard'

export default function StatsPage() {
  const topScorers = [
    { rank: 1, name: 'Harry Kane', team: 'Bayern', value: 33, photo: '/players/kane.jpg' },
    { rank: 2, name: 'Erling Haaland', team: 'Man City', value: 24 },
    { rank: 3, name: 'Kylian Mbappé', team: 'PSG', value: 24 },
  ]

  const columns = [
    { key: 'rank', header: '#', sortable: true, width: '60px' },
    { key: 'name', header: 'Jugador', sortable: true },
    { key: 'team', header: 'Equipo', sortable: true },
    { key: 'goals', header: 'Goles', sortable: true, align: 'center' },
    { key: 'assists', header: 'Asistencias', sortable: true, align: 'center' },
    { key: 'xg', header: 'xG', sortable: true, align: 'right' },
  ]

  const tableData = [
    { rank: 1, name: 'Harry Kane', team: 'Bayern', goals: 33, assists: 8, xg: 28.5 },
    { rank: 2, name: 'Erling Haaland', team: 'Man City', goals: 24, assists: 5, xg: 22.1 },
    // ... más datos
  ]

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="font-display text-4xl font-bold text-slate-900 mb-2">
          Estadísticas de Fútbol
        </h1>
        <p className="text-slate-600">Temporada 2025/2026</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6 mb-8">
        <StatCardGradient
          title="Goles"
          icon="⚽"
          gradient="red"
          players={topScorers}
        />
        <StatCardGradient
          title="Asistencias"
          icon="🎯"
          gradient="blue"
          players={topScorers}
        />
        <StatCardGradient
          title="Goles + Asistencias"
          icon="👑"
          gradient="green"
          players={topScorers}
        />
      </div>

      {/* Formación y Precisión */}
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-6 mb-8">
        <FormationBuilder />
        
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-4">
            Especialistas en Pases
          </h3>
          <div className="grid gap-4">
            <PrecisionCard
              title="Pases Precisos"
              icon="🎯"
              player={{ name: 'Andrés Iniesta', team: 'Barcelona', value: 97, total: 100 }}
              rank={1}
              trend={2.3}
            />
            <PrecisionCard
              title="Pases Clave"
              icon="🔑"
              player={{ name: 'Kevin De Bruyne', team: 'Man City', value: 4.5 }}
              rank={1}
            />
          </div>
        </div>
      </div>

      {/* Tabla Detallada */}
      <div className="max-w-7xl mx-auto">
        <h3 className="font-display text-2xl font-bold text-slate-900 mb-4">
          Estadísticas Detalladas
        </h3>
        <DetailedStatsTable
          columns={columns}
          data={tableData}
          highlightTop={3}
        />
      </div>
    </div>
  )
}
```

---

## 🎨 **Variables CSS Actualizadas**

```css
/* frontend/src/app/globals.css */
:root {
  /* Colores principales */
  --ozmar-primary: #1D9E75;
  --ozmar-primary-light: #34D399;
  --ozmar-primary-dark: #0F6E56;
  
  /* Gradientes */
  --gradient-red: linear-gradient(135deg, #DC2626 0%, #991B1B 100%);
  --gradient-blue: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%);
  --gradient-green: linear-gradient(135deg, #10B981 0%, #059669 100%);
  --gradient-purple: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  
  /* Sombras */
  --shadow-card: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-card-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  
  /* Bordes redondeados */
  --radius-card: 1rem;
  --radius-badge: 9999px;
}
```

---

## ✅ **Checklist de Implementación**

```markdown
## Semana 1: Componentes Base
- [ ] Implementar `StatCardGradient` con animaciones
- [ ] Crear `FormationBuilder` interactivo
- [ ] Desarrollar `DetailedStatsTable` con sorting
- [ ] Construir `PrecisionCard` para estadísticas de pases

## Semana 2: Páginas Completas
- [ ] Página `/stats` con layout completo
- [ ] Página `/stats/players/[id]` para perfiles
- [ ] Página `/stats/teams/[id]` para equipos
- [ ] Sistema de filtros por liga/temporada

## Semana 3: Optimización
- [ ] Lazy loading en imágenes de jugadores
- [ ] Virtual scrolling en tablas largas
- [ ] Cache de estadísticas con SWR
- [ ] Responsive mobile-first
```

---
# 📊 Sistema de Estadísticas Detalladas - Implementación para Ozmar Sport

Excelente referencia. Esta interfaz muestra **estadísticas cara a cara (H2H)** completas con análisis por tiempos, goles, tarjetas y métricas avanzadas. Voy a crear un sistema similar pero con el estilo "Zen Elite" de Ozmar Sport.

---

## 🏗️ Arquitectura del Sistema

### 1️⃣ **Componente Principal: MatchH2HStats**

```tsx
// frontend/src/components/matches/MatchH2HStats.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Shield, 
  Target,
  Clock,
  AlertCircle
} from 'lucide-react'

interface TeamStats {
  name: string
  logo: string
  matchesPlayed: number
  wins: number
  draws: number
  losses: number
  pointsPerMatch: number
  form: ('W' | 'D' | 'L')[]
  goalsScored: number
  goalsConceded: number
  xG: number
  xGA: number
  cleanSheets: number
  failedToScore: number
  scoredFirst: number
  concededFirst: number
}

interface TimeStats {
  period: 'full' | 'firstHalf' | 'secondHalf'
  avgGoalsMatch: number
  avgGoalsScored: number
  avgGoalsConceded: number
  cleanSheets: number
  failedToScore: number
  bothTeamsScored: number
}

interface GoalTiming {
  period: string
  homePercentage: number
  awayPercentage: number
}

export function MatchH2HStats({ 
  homeTeam, 
  awayTeam,
  timeStats,
  goalTiming 
}: { 
  homeTeam: TeamStats
  awayTeam: TeamStats
  timeStats: {
    full: TimeStats[]
    firstHalf: TimeStats[]
    secondHalf: TimeStats[]
  }
  goalTiming: GoalTiming[]
}) {
  const [activePeriod, setActivePeriod] = useState<'full' | 'firstHalf' | 'secondHalf'>('full')
  const [activeTab, setActiveTab] = useState<'general' | 'goals' | 'cards'>('general')

  const currentStats = timeStats[activePeriod]

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Header del Partido */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-6 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <TeamHeader team={homeTeam} align="left" />
          <div className="text-center">
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">First League Armenia</p>
            <p className="text-sm font-bold text-slate-700">28/04 12:00</p>
          </div>
          <TeamHeader team={awayTeam} align="right" />
        </div>
      </div>

      {/* Tabs de Navegación */}
      <div className="flex gap-2 p-4 border-b border-slate-200 overflow-x-auto">
        {['general', 'goals', 'cards', 'corners', 'offsides'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-all",
              activeTab === tab 
                ? "bg-primary text-white shadow-md" 
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {tab === 'general' && 'Estadísticas'}
            {tab === 'goals' && 'Goles'}
            {tab === 'cards' && 'Tarjetas'}
            {tab === 'corners' && 'Córners'}
            {tab === 'offsides' && 'Fueras de Juego'}
          </button>
        ))}
      </div>

      {/* Filtros de Tiempo */}
      <div className="p-4 bg-slate-50 border-b border-slate-200">
        <div className="flex gap-2 justify-center">
          {[
            { key: 'full', label: 'Final' },
            { key: 'firstHalf', label: '1ª parte' },
            { key: 'secondHalf', label: '2ª parte' }
          ].map((period) => (
            <button
              key={period.key}
              onClick={() => setActivePeriod(period.key as any)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                activePeriod === period.key
                  ? "bg-primary text-white shadow-md"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              )}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido de Estadísticas */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'general' && (
            <GeneralStats 
              homeTeam={homeTeam} 
              awayTeam={awayTeam} 
              stats={currentStats}
            />
          )}
          {activeTab === 'goals' && (
            <GoalStats 
              goalTiming={goalTiming}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// Subcomponentes
function TeamHeader({ team, align }: { team: TeamStats; align: 'left' | 'right' }) {
  return (
    <div className={cn("flex items-center gap-3", align === 'right' && "flex-row-reverse")}>
      <img src={team.logo} alt={team.name} className="w-12 h-12 rounded-full object-cover" />
      <div className={cn("text-right", align === 'right' && "text-left")}>
        <p className="font-display font-bold text-slate-900">{team.name}</p>
        <div className="flex gap-1 mt-1">
          {team.form.map((result, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full",
                result === 'W' ? "bg-emerald-500" :
                result === 'D' ? "bg-amber-500" : "bg-red-500"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function GeneralStats({ homeTeam, awayTeam, stats }: any) {
  const statsRows = [
    { label: 'Partidos jugados', home: homeTeam.matchesPlayed, away: awayTeam.matchesPlayed },
    { label: 'Victorias', home: `${homeTeam.wins * 100}%`, away: `${awayTeam.wins * 100}%`, isPercentage: true },
    { label: 'Empates', home: `${homeTeam.draws * 100}%`, away: `${awayTeam.draws * 100}%`, isPercentage: true },
    { label: 'Derrotas', home: `${homeTeam.losses * 100}%`, away: `${awayTeam.losses * 100}%`, isPercentage: true },
    { label: 'Puntos por partido', home: homeTeam.pointsPerMatch, away: awayTeam.pointsPerMatch, decimal: true },
    { label: 'Prom. goles partido', home: stats[0]?.avgGoalsMatch.toFixed(1), away: stats[1]?.avgGoalsMatch.toFixed(1), decimal: true },
    { label: 'Prom. goles marcados', home: stats[0]?.avgGoalsScored.toFixed(1), away: stats[1]?.avgGoalsScored.toFixed(1), decimal: true },
    { label: 'Goles esperados (xG)', home: homeTeam.xG.toFixed(2), away: awayTeam.xG.toFixed(2), decimal: true },
    { label: 'Prom. goles recibidos', home: stats[0]?.avgGoalsConceded.toFixed(1), away: stats[1]?.avgGoalsConceded.toFixed(1), decimal: true },
    { label: 'Goles esperados en contra (xGA)', home: homeTeam.xGA.toFixed(2), away: awayTeam.xGA.toFixed(2), decimal: true },
    { label: 'Portería a cero', home: `${homeTeam.cleanSheets * 100}%`, away: `${awayTeam.cleanSheets * 100}%`, isPercentage: true },
    { label: 'No marcó', home: `${homeTeam.failedToScore * 100}%`, away: `${awayTeam.failedToScore * 100}%`, isPercentage: true },
  ]

  return (
    <div className="space-y-3">
      {statsRows.map((stat, index) => (
        <StatRow key={index} {...stat} />
      ))}
    </div>
  )
}

function StatRow({ label, home, away, isPercentage = false, decimal = false }: any) {
  const homeValue = typeof home === 'number' ? home : parseFloat(home) || 0
  const awayValue = typeof away === 'number' ? away : parseFloat(away) || 0
  
  const getIndicator = (value: number) => {
    if (value > 60) return { color: 'bg-emerald-500', icon: TrendingUp }
    if (value > 40) return { color: 'bg-amber-500', icon: Minus }
    return { color: 'bg-red-500', icon: TrendingDown }
  }

  const homeIndicator = getIndicator(homeValue)
  const awayIndicator = getIndicator(awayValue)

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
    >
      {/* Home Team */}
      <div className="flex-1 flex items-center gap-2">
        <div className={cn("w-12 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white", homeIndicator.color)}>
          {typeof home === 'string' && home.includes('%') ? home : homeValue.toFixed(1)}
        </div>
      </div>

      {/* Label */}
      <div className="px-4 text-sm font-bold text-slate-600 text-center min-w-[180px]">
        {label}
      </div>

      {/* Away Team */}
      <div className="flex-1 flex items-center justify-end gap-2">
        <div className={cn("w-12 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white", awayIndicator.color)}>
          {typeof away === 'string' && away.includes('%') ? away : awayValue.toFixed(1)}
        </div>
      </div>
    </motion.div>
  )
}

function GoalStats({ goalTiming, homeTeam, awayTeam }: any) {
  return (
    <div className="space-y-6">
      <h4 className="font-display text-lg font-bold text-slate-900 mb-4">Goles por Período</h4>
      
      {goalTiming.map((timing: GoalTiming, index: number) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-slate-700">{timing.period}</span>
            <span className="text-slate-500">{timing.homePercentage}% - {timing.awayPercentage}%</span>
          </div>
          <div className="flex gap-1 h-8">
            <div 
              className="bg-primary rounded-l-lg transition-all"
              style={{ width: `${timing.homePercentage}%` }}
            />
            <div className="bg-slate-200 w-px" />
            <div 
              className="bg-slate-600 rounded-r-lg transition-all"
              style={{ width: `${timing.awayPercentage}%` }}
            />
          </div>
        </div>
      ))}

      {/* xG Comparison */}
      <div className="mt-8 p-4 bg-gradient-to-br from-primary/5 to-slate-100 rounded-2xl border border-primary/20">
        <h5 className="font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Target className="text-primary" size={20} />
          Goles Esperados (xG)
        </h5>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-3xl font-display font-bold text-primary mb-1">{homeTeam.xG.toFixed(2)}</p>
            <p className="text-xs text-slate-500">Local</p>
          </div>
          <div>
            <p className="text-3xl font-display font-bold text-slate-700 mb-1">{awayTeam.xG.toFixed(2)}</p>
            <p className="text-xs text-slate-500">Visitante</p>
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

### 2️⃣ **Componente: FormIndicator**

```tsx
// frontend/src/components/matches/FormIndicator.tsx
'use client'

interface FormIndicatorProps {
  form: ('W' | 'D' | 'L')[]
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: { dot: 'w-2 h-2', gap: 'gap-1' },
  md: { dot: 'w-3 h-3', gap: 'gap-1.5' },
  lg: { dot: 'w-4 h-4', gap: 'gap-2' }
}

export function FormIndicator({ form, size = 'md' }: FormIndicatorProps) {
  const config = sizes[size]
  
  return (
    <div className={cn("flex", config.gap)}>
      {form.map((result, index) => (
        <div
          key={index}
          className={cn(
            "rounded-full",
            config.dot,
            result === 'W' ? "bg-emerald-500" :
            result === 'D' ? "bg-amber-500" : "bg-red-500",
            "hover:scale-110 transition-transform cursor-pointer"
          )}
          title={result === 'W' ? 'Victoria' : result === 'D' ? 'Empate' : 'Derrota'}
        />
      ))}
    </div>
  )
}
```

---

### 3️⃣ **Componente: StatsComparison**

```tsx
// frontend/src/components/stats/StatsComparison.tsx
'use client'

import { motion } from 'framer-motion'

interface ComparisonItem {
  label: string
  homeValue: number
  awayValue: number
  suffix?: string
  isPercentage?: boolean
}

export function StatsComparison({ items }: { items: ComparisonItem[] }) {
  const maxValue = Math.max(...items.flatMap(i => [i.homeValue, i.awayValue]))

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        const homePercent = (item.homeValue / maxValue) * 100
        const awayPercent = (item.awayValue / maxValue) * 100

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="space-y-2"
          >
            {/* Home Bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-8 bg-gradient-to-r from-primary/20 to-primary rounded-l-lg flex items-center justify-end pr-3">
                <span className="text-sm font-bold text-slate-900">
                  {item.isPercentage ? item.homeValue.toFixed(1) + '%' : item.homeValue.toFixed(2) + (item.suffix || '')}
                </span>
              </div>
            </div>

            {/* Label */}
            <p className="text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
              {item.label}
            </p>

            {/* Away Bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-8 bg-gradient-to-r from-slate-400 to-slate-600 rounded-r-lg flex items-center justify-start pl-3">
                <span className="text-sm font-bold text-white">
                  {item.isPercentage ? item.awayValue.toFixed(1) + '%' : item.awayValue.toFixed(2) + (item.suffix || '')}
                </span>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
```

---

### 4️⃣ **Página Completa de Estadísticas**

```tsx
// frontend/src/app/[locale]/matches/[id]/stats/page.tsx
'use client'

import { MatchH2HStats } from '@/components/matches/MatchH2HStats'
import { FormIndicator } from '@/components/matches/FormIndicator'
import { StatsComparison } from '@/components/stats/StatsComparison'

export default function MatchStatsPage({ params }: { params: { id: string } }) {
  // Datos de ejemplo (en producción vendrían de la API)
  const homeTeam = {
    name: 'Ararat-Armenia II',
    logo: '/teams/ararat.png',
    matchesPlayed: 5,
    wins: 0.2,
    draws: 0.4,
    losses: 0.4,
    pointsPerMatch: 1,
    form: ['W', 'D', 'L', 'D', 'L'] as const,
    goalsScored: 2.2,
    goalsConceded: 2.12,
    xG: 2.2,
    xGA: 3.17,
    cleanSheets: 0,
    failedToScore: 0,
    scoredFirst: 0.2,
    concededFirst: 0.8
  }

  const awayTeam = {
    name: 'Pyunik II',
    logo: '/teams/pyunik.png',
    matchesPlayed: 5,
    wins: 0.2,
    draws: 0.4,
    losses: 0.4,
    pointsPerMatch: 1,
    form: ['W', 'D', 'L', 'D', 'W'] as const,
    goalsScored: 1.2,
    goalsConceded: 2,
    xG: 1.09,
    xGA: 2.58,
    cleanSheets: 0.2,
    failedToScore: 0,
    scoredFirst: 0.4,
    concededFirst: 0.6
  }

  const goalTiming = [
    { period: '0-15\'', homePercentage: 40, awayPercentage: 20 },
    { period: '16-30\'', homePercentage: 60, awayPercentage: 60 },
    { period: '31\'-1ªP', homePercentage: 80, awayPercentage: 40 },
    { period: '1ªP-60\'', homePercentage: 20, awayPercentage: 40 },
    { period: '61\'-75\'', homePercentage: 60, awayPercentage: 60 },
    { period: '75\'-Final', homePercentage: 40, awayPercentage: 40 },
  ]

  const timeStats = {
    full: [
      { period: 'full', avgGoalsMatch: 4.4, avgGoalsScored: 2.2, avgGoalsConceded: 2.12, cleanSheets: 0, failedToScore: 0, bothTeamsScored: 1 },
      { period: 'full', avgGoalsMatch: 3.2, avgGoalsScored: 1.2, avgGoalsConceded: 2, cleanSheets: 0.2, failedToScore: 0, bothTeamsScored: 0.8 }
    ],
    firstHalf: [],
    secondHalf: []
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-bold text-slate-900 mb-2">
            Estadísticas del Partido
          </h1>
          <p className="text-slate-600">First League Armenia • Temporada 2025/2026</p>
        </div>

        {/* Stats Principales */}
        <MatchH2HStats
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          timeStats={timeStats}
          goalTiming={goalTiming}
        />

        {/* Comparación Visual */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <h3 className="font-display text-xl font-bold text-slate-900 mb-6">
            Comparación Detallada
          </h3>
          <StatsComparison
            items={[
              { label: 'Goles por partido', homeValue: 2.2, awayValue: 1.2 },
              { label: 'xG (Goles esperados)', homeValue: 2.2, awayValue: 1.09 },
              { label: 'Portería a cero %', homeValue: 0, awayValue: 20, isPercentage: true },
              { label: 'Ambos marcan %', homeValue: 100, awayValue: 80, isPercentage: true },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
```

---

## 🎨 **Estilos CSS Adicionales**

```css
/* frontend/src/app/globals.css */

/* Animaciones para barras de progreso */
@keyframes fillBar {
  from { width: 0; }
  to { width: var(--target-width); }
}

.animate-fill-bar {
  animation: fillBar 1s ease-out forwards;
}

/* Gradientes personalizados */
.bg-gradient-stats-home {
  background: linear-gradient(135deg, #1D9E75 0%, #34D399 100%);
}

.bg-gradient-stats-away {
  background: linear-gradient(135deg, #64748B 0%, #94A3B8 100%);
}

/* Hover effects para filas de estadísticas */
.stat-row:hover {
  background: linear-gradient(to right, rgba(29, 158, 117, 0.05), transparent);
}

/* Responsive */
@media (max-width: 640px) {
  .stat-label {
    font-size: 0.75rem;
  }
  .stat-value {
    font-size: 0.875rem;
  }
}
```

---

## ✅ **Checklist de Implementación**

```markdown
## Componentes a Crear
- [ ] MatchH2HStats (principal)
- [ ] FormIndicator (forma reciente)
- [ ] StatsComparison (barras comparativas)
- [ ] GoalTimingChart (goles por período)
- [ ] XGComparison (goles esperados)

## Páginas
- [ ] /matches/[id]/stats (página completa)
- [ ] /teams/[id]/stats (estadísticas de equipo)
- [ ] /players/[id]/stats (estadísticas de jugador)

## Features
- [ ] Filtros por período (Final/1ª/2ª)
- [ ] Tabs de navegación (General/Goles/Tarjetas)
- [ ] Animaciones suaves con Framer Motion
- [ ] Responsive mobile-first
- [ ] Carga lazy de datos
```

---

**¿Quieres que genere el código completo de algún componente específico o prefieres que comencemos con la integración de datos reales desde tu backend?** 📊🎯
 

 