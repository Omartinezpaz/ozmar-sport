'use client'

import { motion } from 'framer-motion'
import { 
  User as UserIcon, 
  Settings2, 
  Bell, 
  ShieldCheck, 
  Send,
  ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'

type BotUser = {
  id: number
  username: string
  email: string
  telegram_id: number
  role: string
  tier: string
  subscription_status: string
  telegram_prefs: {
    alerts: boolean
    min_efficiency: number
    leagues: any[]
    cups: any[]
    live_goals: boolean
  }
  created_at: string
}

type Props = {
  users: BotUser[]
  isLoading: boolean
}

export function BotUsersTable({ users, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-20 bg-white/5 border border-border rounded-xl" />
        ))}
      </div>
    )
  }

  if (!users?.length) {
    return (
      <div className="p-20 text-center border border-dashed border-border rounded-3xl bg-white/[0.01]">
        <UserIcon size={40} className="mx-auto text-slate-800 mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
          No se detectaron analistas vinculados con Telegram
        </p>
      </div>
    )
  }

  return (
    <div className="bg-[#0a1219] border border-border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-border">
              <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Analista</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Telegram ID</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Tier / Privilegios</th>
              <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Configuración</th>
              <th className="px-8 py-6 text-right text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {users.map((user) => (
              <motion.tr 
                key={user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="group hover:bg-white/[0.02] transition-colors"
              >
                {/* Analista */}
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-900 border border-border flex items-center justify-center text-primary font-bebas text-xl font-black group-hover:border-primary transition-colors">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bebas font-black text-slate-300 uppercase tracking-wide group-hover:text-primary transition-colors">
                        {user.username}
                      </p>
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{user.email}</p>
                    </div>
                  </div>
                </td>

                {/* Telegram ID */}
                <td className="px-8 py-6">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                    <Send size={10} className="text-sky-500" />
                    {user.telegram_id}
                  </div>
                </td>

                {/* Tier */}
                <td className="px-8 py-6">
                  <div className={cn(
                    "inline-flex items-center gap-2 px-3 py-1 border text-[9px] font-black uppercase tracking-widest",
                    user.tier === 'elite' 
                      ? "bg-primary/10 text-primary border-primary/20" 
                      : "bg-white/5 text-slate-400 border-border"
                  )}>
                    <ShieldCheck size={10} />
                    {user.tier}
                  </div>
                </td>

                {/* Config */}
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Bell size={10} className={user.telegram_prefs?.alerts ? 'text-primary' : 'text-slate-700'} />
                      <span className="text-[9px] font-black text-slate-500 uppercase">Alertas</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Settings2 size={10} className="text-amber-500" />
                      <span className="text-[9px] font-black text-slate-300 uppercase">
                        {user.telegram_prefs?.min_efficiency ?? 0}% Efic.
                      </span>
                    </div>
                  </div>
                </td>

                {/* Acciones */}
                <td className="px-8 py-6 text-right">
                  <button className="p-2 border border-border text-slate-600 hover:border-primary hover:text-primary transition-all rounded-lg">
                    <ExternalLink size={14} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
