'use client';
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';
interface Toast {
  id: string; type: ToastType; title: string; message?: string;
  duration?: number; action?: { label: string; onClick: () => void };
}

const ToastContext = createContext<any>(undefined);
const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="text-emerald-400" size={20} />,
  error: <XCircle className="text-red-400" size={20} />,
  warning: <AlertTriangle className="text-amber-400" size={20} />,
  info: <Info className="text-blue-400" size={20} />
};

const variants = {
  initial: { opacity: 0, y: 50, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 500, damping: 30 } },
  exit: { opacity: 0, y: -20, scale: 0.95, transition: { duration: 0.2 } }
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { id, duration: 5000, ...toast };
    setToasts(prev => [...prev, newToast]);
    if (newToast.duration !== Infinity) {
      setTimeout(() => dismissToast(id), newToast.duration);
    }
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[9999] space-y-2 max-w-sm">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div key={toast.id} variants={variants} initial="initial" animate="animate" exit="exit"
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-2xl backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white">{toast.title}</p>
                  {toast.message && <p className="text-sm text-slate-400 mt-1">{toast.message}</p>}
                </div>
                <button onClick={() => dismissToast(toast.id)} className="flex-shrink-0 text-slate-500 hover:text-slate-300"><X size={16} /></button>
              </div>
              {toast.duration !== Infinity && (
                <motion.div className="h-0.5 bg-emerald-500/50 rounded-full mt-3 overflow-hidden" 
                  initial={{ width: "100%" }} animate={{ width: "0%" }} 
                  transition={{ duration: toast.duration! / 1000, ease: "linear" }} />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
export const useSuccessToast = () => { const { showToast } = useToast(); return (title: string, message?: string) => showToast({ type: 'success', title, message }); };
export const useErrorToast = () => { const { showToast } = useToast(); return (title: string, message?: string) => showToast({ type: 'error', title, message }); };
