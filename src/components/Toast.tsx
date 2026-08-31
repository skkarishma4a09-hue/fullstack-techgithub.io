import React from 'react';
import { useStore } from '../context/StoreContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { flashMessages, removeFlash } = useStore();

  if (flashMessages.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
      {flashMessages.map((msg) => {
        let bgColor = 'bg-slate-900 text-white border-slate-700';
        let Icon = Info;
        let iconColor = 'text-blue-400';

        if (msg.type === 'success') {
          bgColor = 'bg-emerald-900/95 text-white border-emerald-700';
          Icon = CheckCircle2;
          iconColor = 'text-emerald-400';
        } else if (msg.type === 'error') {
          bgColor = 'bg-rose-900/95 text-white border-rose-700';
          Icon = AlertCircle;
          iconColor = 'text-rose-400';
        } else if (msg.type === 'warning') {
          bgColor = 'bg-amber-900/95 text-white border-amber-700';
          Icon = AlertTriangle;
          iconColor = 'text-amber-400';
        } else if (msg.type === 'info') {
          bgColor = 'bg-indigo-900/95 text-white border-indigo-700';
          Icon = Info;
          iconColor = 'text-indigo-400';
        }

        return (
          <div
            key={msg.id}
            id={`toast-${msg.id}`}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl backdrop-blur-sm transition-all duration-300 transform translate-y-0 ${bgColor}`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 text-sm font-medium leading-snug">
              {msg.message}
            </div>
            <button
              onClick={() => removeFlash(msg.id)}
              className="text-slate-400 hover:text-white transition-colors p-0.5 rounded"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
