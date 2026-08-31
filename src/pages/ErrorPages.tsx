import React from 'react';
import { useStore } from '../context/StoreContext';
import { AlertTriangle, ShieldAlert, ServerCrash, Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const { setCurrentPage } = useStore();

  return (
    <div className="max-w-md mx-auto text-center py-20 px-4 space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-100 shadow-inner">
        <AlertTriangle className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest">Error 404</span>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Page Not Found</h1>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          The product or page you are looking for does not exist or has been moved.
        </p>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setCurrentPage('home')}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          Back to Store Home
        </button>
      </div>
    </div>
  );
};

export const ForbiddenPage: React.FC = () => {
  const { setCurrentPage } = useStore();

  return (
    <div className="max-w-md mx-auto text-center py-20 px-4 space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-inner">
        <ShieldAlert className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <span className="text-xs font-mono font-bold text-rose-600 uppercase tracking-widest">Error 403</span>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Access Restricted</h1>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          You do not have administrative permissions to view or edit this resource.
        </p>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setCurrentPage('home')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          Return to Safety
        </button>
      </div>
    </div>
  );
};
