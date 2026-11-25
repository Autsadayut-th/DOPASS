import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 -translate-x-1/2 bottom-safe-toast z-[60] pointer-events-none px-4 w-full max-w-xs flex justify-center"
    >
      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-stone-900/95 dark:bg-slate-800/95 border border-stone-700 dark:border-slate-700 text-stone-50 dark:text-slate-100 text-xs font-medium shadow-2xl shadow-black/30 backdrop-blur-md animate-slideUp">
        <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0" />
        <span className="truncate">{message}</span>
      </div>
    </div>
  );
};
