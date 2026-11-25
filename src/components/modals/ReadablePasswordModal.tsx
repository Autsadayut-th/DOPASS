import React from 'react';
import { X, Eye } from 'lucide-react';
import { DopasEntry } from '../../types/entry';

interface ReadablePasswordModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  onClose: () => void;
}

export function getCharClassName(ch: string): string {
  if (/[0-9]/.test(ch)) return 'text-blue-600 dark:text-sky-400 font-bold';
  if (/[a-zA-Z]/.test(ch)) return 'text-stone-900 dark:text-slate-100';
  return 'text-amber-700 dark:text-amber-400 font-bold';
}

export function renderColorizedPassword(password: string): React.ReactNode {
  return Array.from(password).map((ch, idx) => (
    <span key={idx} className={getCharClassName(ch)}>
      {ch}
    </span>
  ));
}

export const ReadablePasswordModal: React.FC<ReadablePasswordModalProps> = ({
  isOpen,
  entry,
  onClose,
}) => {
  if (!isOpen || !entry || !entry.password) return null;

  const chars = Array.from(entry.password);

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="อ่านรหัสผ่านขนาดใหญ่"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DAC6] dark:border-slate-800 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="text-blue-600 dark:text-sky-400 flex-shrink-0" size={18} />
            <h2 className="text-base font-bold text-stone-900 dark:text-slate-100 truncate">
              {entry.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {entry.username?.trim() && (
            <div className="bg-[#F6F0E4] dark:bg-slate-800/70 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs text-stone-500 dark:text-slate-400 flex-shrink-0">User:</span>
              <span className="font-mono text-base text-stone-900 dark:text-slate-100 break-all select-all">
                {entry.username}
              </span>
            </div>
          )}

          {/* Large colorized password display */}
          <div className="bg-[#F7F2E7] dark:bg-slate-950 border border-[#E6DCC9] dark:border-slate-800 rounded-2xl p-5 text-center space-y-3">
            <p className="text-[11px] text-stone-500 dark:text-slate-400">
              รหัสผ่าน ({chars.length} ตัวอักษร)
            </p>
            <div
              data-testid="large-password-display"
              className="font-mono text-2xl sm:text-3xl tracking-[0.14em] leading-relaxed break-all select-all"
            >
              {renderColorizedPassword(entry.password)}
            </div>

            {/* Legend */}
            <div className="pt-2 border-t border-[#E6DCC9] dark:border-slate-800/80 flex items-center justify-center gap-4 text-[11px]">
              <span className="flex items-center gap-1 text-stone-700 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-stone-900 dark:bg-slate-100" />
                ตัวอักษร
              </span>
              <span className="flex items-center gap-1 text-blue-600 dark:text-sky-400">
                <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-sky-400" />
                ตัวเลข (0-9)
              </span>
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-600 dark:bg-amber-400" />
                สัญลักษณ์
              </span>
            </div>
          </div>

          {/* Character-by-character index grid for effortless PC typing */}
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
            {chars.map((ch, idx) => (
              <div
                key={idx}
                className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-lg py-1.5 flex flex-col items-center justify-center"
              >
                <span className="text-[9px] text-stone-400 dark:text-slate-500 leading-none mb-1">
                  {idx + 1}
                </span>
                <span className={`font-mono text-base leading-none ${getCharClassName(ch)}`}>
                  {ch === ' ' ? '␣' : ch}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pt-3 pb-safe-modal sm:py-3 border-t border-[#E5DAC6] dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-300 text-xs font-medium rounded-xl transition"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
