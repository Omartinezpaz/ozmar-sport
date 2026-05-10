// frontend/src/components/ui/DataTable.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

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
  className?: string
}

export function DataTable({
  columns,
  data,
  onRowClick,
  stickyHeader = true,
  className
}: DataTableProps) {
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0;
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm", className)}>
      <table className="w-full text-left border-collapse">
        <thead className={cn(
          'bg-slate-50',
          stickyHeader && 'sticky top-0 z-10 shadow-sm'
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
                  'px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200',
                  col.align === 'center' && 'text-center',
                  col.align === 'right' && 'text-right',
                  col.sortable && 'cursor-pointer hover:text-primary transition-colors select-none'
                )}
              >
                <div className={cn("flex items-center gap-2", col.align === 'center' && "justify-center", col.align === 'right' && "justify-end")}>
                  {col.header}
                  {col.sortable && sortConfig?.key === col.key && (
                    <span className="text-primary">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <AnimatePresence mode="popLayout">
            {sortedData.map((row, idx) => (
              <motion.tr
                key={row.id || idx}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02 }}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "hover:bg-primary/[0.02] transition-colors",
                  onRowClick && "cursor-pointer"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-6 py-4 text-sm text-slate-600 font-medium',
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
