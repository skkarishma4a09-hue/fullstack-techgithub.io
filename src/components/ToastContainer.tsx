import ReactByte from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useProject();

  if (toasts.length === 0) return null;

  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info
  };

  const colorStyles = {
    success: 'bg-emerald-950/90 text-emerald-100 border-emerald-700/60 shadow-emerald-950/30',
    error: 'bg-rose-950/90 text-rose-100 border-rose-700/60 shadow-rose-950/30',
    warning: 'bg-amber-950/90 text-amber-100 border-amber-700/60 shadow-amber-950/30',
    info: 'bg-slate-900/90 text-slate-100 border-slate-700/60 shadow-slate-950/30'
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none p-2">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md shadow-lg transition-all animate-in slide-in-from-bottom-3 duration-200 ${
              colorStyles[toast.type]
            }`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs">{toast.title}</p>
              <p className="text-[11px] opacity-90 leading-snug mt-0.5">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="opacity-70 hover:opacity-100 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
