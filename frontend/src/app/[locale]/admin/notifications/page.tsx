'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Send, 
  Users, 
  Target, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  History,
  Eye,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';
import useSWR from 'swr';

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export default function AdminNotificationsPage() {
  const [message, setMessage] = useState('');
  const [type, setType] = useState('vip_prediction');
  const [filters, setFilters] = useState({ roles: ['pro', 'elite'], has_telegram: true });
  const [isSending, setIsSending] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<number | null>(null);

  const { data: tasks, mutate: mutateTasks } = useSWR('/admin/notifications/tasks', fetcher, { refreshInterval: 5000 });
  const { data: audienceCount } = useSWR(['/admin/notifications/audiences/count', filters], 
    ([url, f]) => apiClient.post(url, f).then(res => res.data.data.count)
  );

  const handleSend = async () => {
    if (!message) return toast.error('El mensaje no puede estar vacío');
    
    setIsSending(true);
    try {
      const res = await apiClient.post('/admin/notifications/send', {
        type,
        message,
        filters
      });
      toast.success('🚀 Envío masivo iniciado correctamente');
      setActiveTaskId(res.data.data.task_id);
      setMessage('');
      mutateTasks();
    } catch (error) {
      toast.error('Error al iniciar el envío masivo');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-10 pb-20 max-w-6xl mx-auto">
      <header className="flex justify-between items-end">
         <div>
            <h1 className="text-4xl font-black font-bebas text-white uppercase tracking-tighter flex items-center gap-4">
               <Target className="text-[#1D9E75]" size={36} /> Panel de <span className="text-[#1D9E75]">Comando VIP</span>
            </h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-1">
               Envío masivo de predicciones de alta confianza y alertas técnicas.
            </p>
         </div>
         <div className="flex gap-2">
            <Badge variant="outline" className="bg-slate-900 border-white/5 text-slate-400 font-black h-8 px-4">
               AUDIENCIA ESTIMADA: {audienceCount || 0} USUARIOS
            </Badge>
         </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Editor de Mensajes */}
        <div className="lg:col-span-2 space-y-8">
           <Card className="bg-slate-900 border-white/5 rounded-[2rem] overflow-hidden">
              <CardHeader className="border-b border-white/5 bg-white/[0.02]">
                 <CardTitle className="font-bebas text-xl text-white uppercase tracking-tight flex items-center gap-2">
                    <Zap className="text-amber-500" size={20} /> Redactar Alerta de Trading
                 </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tipo de Notificación</label>
                    <div className="flex gap-2">
                       {['vip_prediction', 'match_alert', 'system_maintenance'].map(t => (
                          <Button 
                            key={t}
                            onClick={() => setType(t)}
                            variant={type === t ? 'default' : 'outline'}
                            className={`rounded-xl font-black font-bebas text-sm ${type === t ? 'bg-[#1D9E75] text-slate-950' : 'border-white/5 text-slate-400'}`}
                          >
                             {t.replace('_', ' ').toUpperCase()}
                          </Button>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Contenido del Mensaje (Markdown soportado)</label>
                    <Textarea 
                       value={message}
                       onChange={(e) => setMessage(e.target.value)}
                       placeholder="🔥 **ALERTA DE PICK VIP** 🔥\n\nPartido: {match}\nSelección: {pick}\nConfianza: {confidence}%"
                       className="bg-slate-950 border-white/5 rounded-2xl min-h-[200px] text-white font-mono text-sm p-6 focus:border-[#1D9E75]/50 transition-all"
                    />
                 </div>

                 <div className="flex justify-between items-center pt-4">
                    <p className="text-[10px] text-slate-500 italic">
                       * El mensaje se enviará prioritariamente por Telegram y Web Push.
                    </p>
                    <Button 
                       onClick={handleSend}
                       disabled={isSending || !message}
                       className="bg-[#1D9E75] hover:bg-[#188b66] text-slate-950 font-black font-bebas text-lg px-10 h-12 rounded-xl shadow-[0_0_20px_rgba(29,158,117,0.3)]"
                    >
                       {isSending ? <RefreshCw className="animate-spin mr-2" /> : <Send className="mr-2" size={18} />}
                       DESPLEGAR NOTIFICACIÓN
                    </Button>
                 </div>
              </CardContent>
           </Card>

           {/* Preview Panel */}
           <Card className="bg-slate-900 border-white/5 rounded-[2rem] border-dashed">
              <CardHeader>
                 <CardTitle className="font-bebas text-xl text-white uppercase tracking-tight flex items-center gap-2">
                    <Eye size={20} className="text-slate-400" /> Vista Previa Realista
                 </CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="max-w-[400px] mx-auto bg-[#1c242f] rounded-2xl p-4 shadow-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-3">
                       <div className="w-10 h-10 bg-[#1D9E75] rounded-full flex items-center justify-center font-black text-slate-950">OS</div>
                       <div>
                          <p className="text-sm font-black text-white">OzmarSportsBot</p>
                          <p className="text-[10px] text-[#1D9E75] font-bold uppercase">bot</p>
                       </div>
                    </div>
                    <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                       {message || "El contenido de tu mensaje aparecerá aquí..."}
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/5">
                       <div className="bg-[#1D9E75]/10 text-[#1D9E75] text-center p-2 rounded-lg text-[10px] font-black uppercase tracking-widest">
                          Añadir a mi Quiniela
                       </div>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Historial y Métricas */}
        <div className="space-y-8">
           <Card className="bg-slate-900 border-white/5 rounded-[2rem] h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                 <CardTitle className="font-bebas text-xl text-white uppercase tracking-tight flex items-center gap-2">
                    <History size={20} className="text-[#1D9E75]" /> Historial de Envíos
                 </CardTitle>
                 <Button variant="ghost" size="sm" onClick={() => mutateTasks()}>
                    <RefreshCw size={14} className="text-slate-500" />
                 </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                 {tasks?.length === 0 && <p className="text-center text-slate-500 py-10 text-[10px] uppercase font-black">No hay envíos recientes</p>}
                 {tasks?.map((task: any) => (
                    <div key={task.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                       <div className="flex justify-between items-start">
                          <div>
                             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{new Date(task.created_at).toLocaleDateString()}</p>
                             <p className="text-xs font-black text-white uppercase truncate max-w-[150px]">{task.content.message}</p>
                          </div>
                          <Badge className={task.status === 'completed' ? 'bg-[#1D9E75]' : 'bg-amber-500 animate-pulse'}>
                             {task.status.toUpperCase()}
                          </Badge>
                       </div>
                       
                       <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase">
                             <span>Progreso: {Math.round((task.sent_count / task.total_recipients) * 100)}%</span>
                             <span>{task.sent_count} / {task.total_recipients}</span>
                          </div>
                          <Progress value={(task.sent_count / task.total_recipients) * 100} className="h-1 bg-white/5" />
                       </div>

                       <div className="flex gap-4 pt-2 border-t border-white/5">
                          <div className="flex items-center gap-1">
                             <CheckCircle2 size={10} className="text-emerald-500" />
                             <span className="text-[9px] font-black text-emerald-500">{task.sent_count} Éxitos</span>
                          </div>
                          <div className="flex items-center gap-1">
                             <AlertCircle size={10} className="text-rose-500" />
                             <span className="text-[9px] font-black text-rose-500">{task.failed_count} Fallidos</span>
                          </div>
                       </div>
                    </div>
                 ))}
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
