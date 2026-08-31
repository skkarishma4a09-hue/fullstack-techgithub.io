import React from 'react';
import { useSocial } from '../context/SocialContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { flashMessages, removeFlash } = useSocial();

  if (flashMessages.length === 0) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {flashMessages.map(msg => (
        <div
          key={msg.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 p-3.5 rounded-2xl shadow-xl border backdrop-blur-md transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-3 ${
            msg.type === 'success'
              ? 'bg-slate-900/95 text-white border-emerald-500/30'
              : msg.type === 'error'
              ? 'bg-rose-950/95 text-rose-100 border-rose-500/30'
              : 'bg-slate-900/95 text-slate-100 border-indigo-500/30'
          }`}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {msg.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
            {msg.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
            {msg.type === 'info' && <Info className="w-5 h-5 text-indigo-400 shrink-0" />}
            <p className="text-xs font-medium leading-snug break-words">{msg.text}</p>
          </div>
          <button
            onClick={() => removeFlash(msg.id)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
