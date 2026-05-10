'use client'

import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import {
  Send, Zap, CheckCircle2, AlertCircle,
  History, Eye, RefreshCw, Sparkles, Megaphone
} from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'
import useSWR from 'swr'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useLocale, useT } from '@/hooks/useTranslations'
import { BotUsersTable } from '@/components/admin/BotUsersTable'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type NotifType = 'vip_prediction' | 'match_alert' | 'system_maintenance'

type Task = {
  id: number
  created_at: string
  status: 'completed' | 'pending' | string
  content: { message: string }
  sent_count: number
  failed_count: number
  total_recipients: number
}

type Filters = {
  roles: string[]
  has_telegram: boolean
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const NOTIF_TYPES: NotifType[] = ['vip_prediction', 'match_alert', 'system_maintenance']

const DEFAULT_FILTERS: Filters = { roles: ['pro', 'elite'], has_telegram: true }

const fetcher = (url: string) => apiClient.get(url).then(r => r.data.data)

// ─── TaskCard ─────────────────────────────────────────────────────────────────

function TaskCard({ task, delay, locale, t }: { task: Task; delay: number; locale: string; t: any }) {
  const progress = task.total_recipients > 0
    ? Math.round((task.sent_count / task.total_recipients) * 100)
    : 0
  const isCompleted = task.status === 'completed'

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 * delay }}
      className="p-6 bg-white/[0.02] rounded-2xl border border-border/50 space-y-5 hover:border-slate-600 transition-all"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
            {new Date(task.created_at).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
          <p className="text-xs font-bold text-slate-300 uppercase truncate max-w-[140px]">
            {task.content.message}
          </p>
        </div>
        <span className={cn(
          'px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest border',
          isCompleted
            ? 'bg-primary/20 text-primary border-primary/20'
            : 'bg-amber-500/20 text-amber-500 border-amber-500/20 animate-pulse'
        )}>
          {task.status}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
          <span>{t('history.task.progress')}</span>
          <span className="text-slate-300">{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-primary"
          />
        </div>
        <div className="flex justify-between text-[8px] font-bold text-slate-600 uppercase">
          <span>{task.sent_count} / {task.total_recipients}</span>
          <span>{t('history.task.sent')}</span>
        </div>
      </div>

      <div className="flex gap-4 pt-4 border-t border-border/30">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={12} className="text-primary" />
          <span className="text-[9px] font-black text-primary uppercase">{task.sent_count}</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertCircle size={12} className="text-rose-500" />
          <span className="text-[9px] font-black text-rose-500 uppercase">{task.failed_count}</span>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminNotificationsPage() {
  const [activeTab, setActiveTab] = useState<'broadcast' | 'audience'>('broadcast')
  const [message, setMessage]   = useState('')
  const [type, setType]         = useState<NotifType>('vip_prediction')
  const [filters, setFilters]   = useState<Filters>(DEFAULT_FILTERS)
  const [isSending, setIsSending] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const { locale } = useLocale()
  const t = useT('admin')

  const { data: tasks, mutate: mutateTasks } = useSWR<Task[]>(
    '/admin/notifications/tasks',
    fetcher,
    { refreshInterval: 5_000 }
  )

  const { data: audienceCount } = useSWR(
    ['/admin/notifications/audiences/count', filters],
    ([url, f]) => apiClient.post(url, f).then(r => r.data.data.count)
  )

  const { data: botUsers, isLoading: loadingUsers } = useSWR(
    activeTab === 'audience' ? '/admin/notifications/audiences' : null,
    fetcher
  )

  const handleSend = async () => {
    if (!message.trim()) return toast.error(t('notifications.toasts.empty_message'))
    setShowConfirm(true)
  }

  const confirmSend = async () => {
    setShowConfirm(false)
    setIsSending(true)
    try {
      await apiClient.post('/admin/notifications/send', {
        type,
        message,
        filters,
      })
      toast.success(t('notifications.toasts.success'))
      setMessage('')
      mutateTasks()
    } catch {
      toast.error(t('notifications.toasts.error'))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-16 animate-in fade-in duration-700">

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">
              {t('notifications.header.subtitle')}
            </span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase tracking-tighter"
            dangerouslySetInnerHTML={{ __html: t('notifications.header.title') }}
          />
        </div>

        <div className="flex items-center gap-8 pb-2 relative z-10">
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              {t('notifications.header.audience_estimated')}
            </p>
            <p className="text-2xl font-bebas font-black text-primary tracking-tight">
              {audienceCount ?? 0} {t('notifications.header.users')}
            </p>
          </div>
          <div className="w-px h-12 bg-border" />
          <Megaphone className="text-primary/40 animate-pulse" size={28} />
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-border/50 pb-px">
        <button
          onClick={() => setActiveTab('broadcast')}
          className={cn(
            "px-8 py-4 text-[10px] font-black uppercase tracking-[0.3em] transition-all relative",
            activeTab === 'broadcast' ? "text-primary" : "text-slate-500 hover:text-slate-300"
          )}
        >
          {t('notifications.tabs.broadcast')}
          {activeTab === 'broadcast' && (
            <motion.div layoutId="notif-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('audience')}
          className={cn(
            "px-8 py-4 text-[10px] font-black uppercase tracking-[0.3em] transition-all relative",
            activeTab === 'audience' ? "text-primary" : "text-slate-500 hover:text-slate-300"
          )}
        >
          {t('notifications.tabs.audience')}
          {activeTab === 'audience' && (
            <motion.div layoutId="notif-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          )}
        </button>
      </div>

      {activeTab === 'broadcast' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Editor */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0a1219] border border-border p-12 space-y-12 relative overflow-hidden rounded-2xl"
            >
              <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />

              <div className="flex items-center justify-between relative z-10 border-b border-border/50 pb-8">
                <h3 className="text-3xl font-bebas font-black text-slate-300 tracking-tight uppercase flex items-center gap-4">
                  <Zap className="text-amber-500" size={24} />
                  {t('notifications.broadcast.title')}
                </h3>
                <Sparkles size={20} className="text-primary/20" />
              </div>

              <div className="space-y-10 relative z-10">
                {/* Tipo */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                    {t('notifications.broadcast.channel_label')}
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {NOTIF_TYPES.map(t => (
                      <button
                        key={t}
                        onClick={() => setType(t)}
                        className={cn(
                          'px-6 py-3 rounded-xl font-bebas text-lg tracking-wider transition-all border',
                          type === t
                            ? 'bg-primary text-slate-950 border-primary shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                            : 'bg-white/5 border-border text-slate-400 hover:text-slate-300 hover:border-slate-700'
                        )}
                      >
                        {t.replaceAll('_', ' ').toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filtros de Audiencia */}
                <div className="space-y-6 bg-white/[0.02] border border-border/50 p-8 rounded-2xl">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                    {t('notifications.broadcast.segmentation_label')}
                  </label>
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="space-y-3">
                      <p className="text-[9px] font-bold text-slate-600 uppercase">{t('notifications.broadcast.roles_target')}</p>
                      <div className="flex gap-2">
                        {['free', 'pro', 'elite', 'admin'].map(r => (
                          <button
                            key={r}
                            onClick={() => {
                              const newRoles = filters.roles.includes(r)
                                ? filters.roles.filter(x => x !== r)
                                : [...filters.roles, r]
                              setFilters({ ...filters, roles: newRoles })
                            }}
                            className={cn(
                              "px-4 py-2 border text-[10px] font-black uppercase tracking-widest transition-all",
                              filters.roles.includes(r)
                                ? "bg-primary/20 text-primary border-primary/40"
                                : "bg-transparent text-slate-600 border-border"
                            )}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="w-px h-12 bg-border/50 hidden md:block" />
                    <div className="space-y-3">
                      <p className="text-[9px] font-bold text-slate-600 uppercase">{t('notifications.broadcast.telegram_filter')}</p>
                      <button
                        onClick={() => setFilters({ ...filters, has_telegram: !filters.has_telegram })}
                        className={cn(
                          "px-4 py-2 border text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                          filters.has_telegram
                            ? "bg-sky-500/20 text-sky-400 border-sky-500/40"
                            : "bg-transparent text-slate-600 border-border"
                        )}
                      >
                        <Send size={12} />
                        {t('notifications.broadcast.telegram_active_only')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mensaje */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                    {t('notifications.broadcast.content_label')}
                  </label>
                  <div className="relative group">
                    <Textarea
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder={"🔥 **ALERTA DE PICK VIP** 🔥\n\nPartido: {match}\nSelección: {pick}\nConfianza: {confidence}%"}
                      className="bg-slate-950 border-border rounded-2xl min-h-[250px] text-slate-300 font-mono text-sm p-8 focus:border-primary focus:ring-0 transition-all placeholder:text-slate-800"
                    />
                    <div className="absolute bottom-4 right-4 text-[9px] font-bold text-slate-700 uppercase tracking-widest group-focus-within:text-primary transition-colors">
                      {t('notifications.broadcast.safe_mode')}
                    </div>
                  </div>
                </div>

                {/* Footer del editor */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-border/50">
                  <p className="text-[10px] text-slate-600 font-medium uppercase tracking-widest max-w-xs">
                    * El mensaje será procesado por los nodos de envío prioritario Telegram-Push.
                  </p>
                  <button
                    onClick={handleSend}
                    disabled={isSending || !message.trim()}
                    className="w-full md:w-auto bg-primary hover:bg-emerald-400 text-slate-950 font-black font-bebas text-2xl px-12 h-16 rounded-xl shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-all flex items-center justify-center gap-4 group disabled:opacity-50"
                  >
                    {isSending
                      ? <RefreshCw className="animate-spin" size={20} />
                      : <Send className="group-hover:translate-x-1 transition-transform" size={20} />
                    }
                    {t('notifications.broadcast.deploy_button')}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Preview */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-[#0a1219] border border-dashed border-border p-12 rounded-2xl"
            >
              <div className="flex items-center gap-4 mb-10">
                <Eye size={20} className="text-slate-500" />
                <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">
                  {t('notifications.broadcast.preview.title')}
                </h4>
              </div>
              <div className="max-w-[450px] mx-auto bg-slate-950 rounded-3xl p-6 shadow-2xl border border-border">
                <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-4">
                  <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center font-black text-slate-950 text-xl font-bebas">
                    OS
                  </div>
                  <div>
                    <p className="text-sm font-black text-white tracking-tight uppercase">{t('notifications.broadcast.preview.bot_name')}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                      <p className="text-[9px] text-primary font-black uppercase tracking-widest">{t('notifications.broadcast.preview.verified')}</p>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed font-medium min-h-[100px]">
                  {message || t('notifications.broadcast.preview.placeholder')}
                </div>
                <div className="mt-6 pt-4 border-t border-white/5">
                  <div className="bg-primary/10 text-primary text-center p-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-primary/20">
                    {t('notifications.broadcast.preview.action_button')}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Historial */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-[#0a1219] border border-border p-10 space-y-10 rounded-2xl sticky top-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-3xl font-bebas font-black text-slate-300 tracking-tight uppercase flex items-center gap-3">
                  <History size={20} className="text-primary" />
                  {t('notifications.history.title')}
                </h3>
                <button
                  onClick={() => mutateTasks()}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors group"
                >
                  <RefreshCw size={16} className="text-slate-600 group-hover:text-primary transition-colors" />
                </button>
              </div>

              <div className="space-y-6">
                {!tasks?.length ? (
                  <div className="py-20 text-center space-y-4">
                    <Megaphone size={32} className="mx-auto text-slate-800" />
                    <p className="text-[10px] uppercase font-black text-slate-600 tracking-widest">
                      {t('notifications.history.empty')}
                    </p>
                  </div>
                ) : (
                  tasks.map((task, idx) => (
                    <TaskCard key={task.id} task={task} delay={idx} locale={locale} t={t} />
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="flex items-center justify-between bg-white/[0.02] border border-border p-8 rounded-2xl">
            <div className="space-y-1">
              <h3 className="text-2xl font-bebas font-black text-slate-300 uppercase tracking-tight">{t('notifications.audience.title')}</h3>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{t('notifications.audience.subtitle')}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-[9px] font-black text-slate-500 uppercase">{t('notifications.audience.total_linked')}</p>
                <p className="text-xl font-bebas font-black text-primary">{botUsers?.length ?? 0}</p>
              </div>
            </div>
          </div>

          <BotUsersTable users={botUsers ?? []} isLoading={loadingUsers} />
        </div>
      )}

      {/* Confirm Dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="bg-[#0a1219] border-slate-800 text-slate-200 sm:max-w-[500px]">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-bebas font-black tracking-tight uppercase flex items-center gap-3">
              <AlertCircle className="text-amber-500" size={24} />
              {t('notifications.confirm.title')}
            </DialogTitle>
            <DialogDescription 
              className="text-slate-400 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: t('notifications.confirm.description', { count: audienceCount ?? 0 }) }}
            />
          </DialogHeader>

          <div className="bg-white/[0.02] border border-border/50 rounded-xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('notifications.confirm.protocol')}</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">{type.replaceAll('_', ' ')}</span>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('notifications.confirm.preview_message')}</span>
              <p className="text-xs text-slate-400 line-clamp-3 italic">
                &quot;{message}&quot;
              </p>
            </div>
          </div>

          <DialogFooter className="gap-3 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowConfirm(false)}
              className="bg-transparent border-border text-slate-400 hover:bg-white/5 hover:text-white font-bebas text-lg tracking-wider"
            >
              {t('notifications.confirm.abort')}
            </Button>
            <Button
              onClick={confirmSend}
              className="bg-primary hover:bg-emerald-400 text-slate-950 font-black font-bebas text-lg tracking-wider px-8 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              {t('notifications.confirm.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
