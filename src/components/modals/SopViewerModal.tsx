import React, { useState } from 'react';
import { X, Copy, Check, Edit3, BookOpen } from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { copyToClipboard } from '../../services/clipboard';

interface SopViewerModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  onClose: () => void;
  onEdit: (entry: DopasEntry) => void;
}

export const SopViewerModal: React.FC<SopViewerModalProps> = ({
  isOpen,
  entry,
  onClose,
  onEdit,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !entry) return null;

  const handleCopySop = async () => {
    const ok = await copyToClipboard(entry.notes || '');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="text-indigo-400" size={18} />
            <h2 className="text-base font-bold text-slate-100 truncate max-w-[240px]">
              SOP: {entry.title}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopySop}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs text-slate-300 rounded-lg transition"
              title="คัดลอกขั้นตอนทั้งหมด"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy SOP'}</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(entry);
              }}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
              title="แก้ไข"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full hover:bg-slate-800 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1">
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-200 font-mono leading-relaxed whitespace-pre-wrap break-words select-text">
            {entry.notes || 'ไม่มีบันทึกขั้นตอนการทำงานสำหรับรายการนี้'}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};

