'use client'

import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { User } from '@/lib/types'
import {
  Search, Download, Shield, ShieldCheck,
  ArrowRight, Users, Activity, Zap,
  MoreHorizontal, UserCheck, UserPlus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { useT } from '@/hooks/useTranslations'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type UserRole = 'user' | 'pro' | 'admin'

// ─── StatCard ─────────────────────────────────────────────────────────────────

function StatCard({ title, value, icon: Icon, variant = 'default' }: {
  title: string
  value: string | number
  icon: React.ElementType
  variant?: 'default' | 'danger'
}) {
  return (
    <div className="bg-[#0a1219] border border-border p-8 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
        <Icon size={80} />
      </div>
      <div className="space-y-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-1.5 h-1.5 rounded-full',
            variant === 'danger' ? 'bg-rose-500' : 'bg-primary'
          )} />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">{title}</span>
        </div>
        <span className="text-5xl font-bebas font-black text-slate-300 leading-none block">{value}</span>
      </div>
    </div>
  )
}

// ─── UserRow ──────────────────────────────────────────────────────────────────

function UserRow({ user, onRoleChange, t }: {
  user: User
  onRoleChange: (userId: number, role: UserRole) => void
  t: any
}) {
  const ROLE_OPTIONS = [
    { value: 'user' as UserRole,  label: t('users.table.roles.standard') },
    { value: 'pro' as UserRole,   label: t('users.table.roles.pro') },
    { value: 'admin' as UserRole, label: t('users.table.roles.admin') },
  ]
  const isAdmin = user.role === 'admin'

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="group hover:bg-white/[0.02] transition-colors duration-300"
    >
      {/* Identidad */}
      <td className="px-10 py-8">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-slate-900 border border-border flex items-center justify-center text-primary font-bebas font-black text-2xl group-hover:border-primary transition-colors">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <p className="text-xl font-bebas font-black text-slate-300 uppercase tracking-tight group-hover:text-primary transition-colors">
              {user.username}
            </p>
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">ID: #{user.id}</p>
          </div>
        </div>
      </td>

      {/* Contacto */}
      <td className="px-10 py-8">
        <div className="space-y-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user.email}</p>
          <div className="flex items-center gap-3">
            <Zap size={10} className="text-primary" />
            <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{t('users.table.encryption_status')}</span>
          </div>
        </div>
      </td>

      {/* Privilegios */}
      <td className="px-10 py-8 text-center">
        <div className={cn(
          'inline-flex items-center gap-3 px-5 py-2 border font-black text-[9px] uppercase tracking-[0.2em] transition-all',
          isAdmin
            ? 'bg-rose-500/5 text-rose-500 border-rose-500/20'
            : 'bg-primary/5 text-primary border-primary/20'
        )}>
          {isAdmin ? <Shield size={14} /> : <ShieldCheck size={14} />}
          {user.role}
        </div>
      </td>

      {/* Plan */}
      <td className="px-10 py-8 text-center">
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-white/5 px-4 py-2 border border-border">
          {t('users.table.plan_label')}
        </span>
      </td>

      {/* Acciones */}
      <td className="px-10 py-8 text-right">
        <div className="flex items-center justify-end gap-6">
          <div className="relative">
            <select
              value={user.role}
              onChange={e => onRoleChange(user.id, e.target.value as UserRole)}
              className="h-12 bg-transparent border border-border px-6 text-[10px] font-black uppercase tracking-widest text-slate-400 focus:outline-none focus:border-primary transition-all appearance-none cursor-pointer pr-12"
            >
              {ROLE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600">
              <MoreHorizontal size={14} />
            </div>
          </div>
          <button className="w-12 h-12 border border-border flex items-center justify-center text-slate-600 hover:border-primary hover:text-primary transition-all">
            <ArrowRight size={18} />
          </button>
        </div>
      </td>
    </motion.tr>
  )
}

// ─── TableSkeleton ────────────────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <tr key={i} className="animate-pulse h-24">
          <td colSpan={5} className="px-10">
            <div className="h-8 bg-white/5 rounded w-full" />
          </td>
        </tr>
      ))}
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const t = useT('admin')
  const [search, setSearch] = useState('')
  const queryClient = useQueryClient()

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['admin', 'users', search],
    queryFn: async () => {
      const { data } = await api.get(`/api/v1/admin/users?search=${encodeURIComponent(search)}`)
      return data
    },
  })

  const updateRole = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: UserRole }) =>
      api.patch(`/api/v1/admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success(t('users.toasts.role_updated'))
    },
    onError: () => toast.error(t('users.toasts.role_error')),
  })

  const handleExport = useCallback(async () => {
    try {
      const response = await api.post('/api/v1/admin/users/export', {}, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([response.data]))
      const link = Object.assign(document.createElement('a'), {
        href: url,
        download: `base_analistas_ozmar_${new Date().toISOString().split('T')[0]}.csv`,
      })
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast.success(t('users.toasts.export_success'))
    } catch {
      toast.error(t('users.toasts.export_error'))
    }
  }, [t])

  const handleRoleChange = useCallback((userId: number, role: UserRole) => {
    updateRole.mutate({ userId, role })
  }, [updateRole])

  // Métricas derivadas
  const totalUsers  = users?.length ?? 0
  const totalAdmins = users?.filter(u => u.role === 'admin').length ?? 0
  const totalPro    = users?.filter(u => u.role === 'pro').length ?? 0

  return (
    <div className="space-y-16 pb-24 animate-in fade-in duration-700">

      {/* Header */}
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">
              {t('users.header.subtitle')}
            </span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase"
            dangerouslySetInnerHTML={{ __html: t('users.header.title') }}
          />
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] max-w-2xl leading-relaxed">
            {t('users.header.description')}
          </p>
        </div>

        <div className="relative z-10">
          <button
            onClick={handleExport}
            className="h-16 px-10 border border-border hover:border-primary text-slate-400 hover:text-primary transition-all flex items-center gap-4 group/btn"
          >
            <Download size={18} className="group-hover/btn:translate-y-1 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest">{t('users.header.export_button')}</span>
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard title={t('users.stats.total_analysts')} value={totalUsers}  icon={Users}     />
        <StatCard title={t('users.stats.system_admins')}  value={totalAdmins} icon={Shield}    variant="danger" />
        <StatCard title={t('users.stats.pro_members')}    value={totalPro}    icon={UserCheck} />
        <StatCard title={t('users.stats.new_24h')}    value="+12"         icon={UserPlus}  />
      </div>

      {/* Buscador */}
      <section className="bg-[#0a1219] border border-border p-10 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center gap-8 relative z-10">
          <div className="relative flex-1 group w-full">
            <Search
              className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors"
              size={20}
            />
            <input
              type="text"
              placeholder={t('users.search.placeholder')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-16 bg-white/[0.02] border border-border pl-20 pr-10 text-[11px] font-black text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-primary transition-all uppercase tracking-widest"
            />
          </div>
          <div className="flex items-center gap-4 px-8 py-4 border border-border bg-white/[0.01]">
            <Activity size={16} className="text-primary animate-pulse" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">
              {t('users.search.active_sync')}
            </span>
          </div>
        </div>
      </section>

      {/* Tabla */}
      <section className="space-y-10">
        <div className="flex items-center gap-6 px-2">
          <div className="w-1 h-8 bg-primary shadow-[0_0_15px_rgba(29,158,117,0.4)]" />
          <h2 className="text-3xl font-bebas font-black text-slate-300 uppercase tracking-tight">
            {t('users.table.title')}
          </h2>
        </div>

        <div className="bg-[#0a1219] border border-border overflow-hidden">
          <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.02] border-b border-border">
                  {[
                    t('users.table.headers.identity'),
                    t('users.table.headers.contact'),
                    t('users.table.headers.privileges'),
                    t('users.table.headers.plan'),
                    t('users.table.headers.actions')
                  ].map((h, i) => (
                    <th
                      key={h}
                      className={cn(
                        'px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500',
                        i >= 2 && i < 4 ? 'text-center' : i === 4 ? 'text-right' : ''
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading
                  ? <TableSkeleton />
                  : users?.map(u => (
                      <UserRow key={u.id} user={u} onRoleChange={handleRoleChange} t={t} />
                    ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
