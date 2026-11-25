import React, { useState } from 'react';
import { Pin, Edit3, Trash2, BookOpen, ChevronDown, ChevronUp, ChevronRight } from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { CredentialBox } from './CredentialBox';

interface EntryCardProps {
  entry: DopasEntry;
  onEdit: (entry: DopasEntry) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onOpenSop?: (entry: DopasEntry) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  onEdit,
  onDelete,
  onTogglePin,
  onOpenSop,
}) => {
  const [showSopSnippet, setShowSopSnippet] = useState(false);

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-sm hover:border-slate-600 transition flex flex-col justify-between">
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-100 text-base leading-snug">{entry.title}</h3>
            {entry.category && (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-700 text-blue-300 rounded-md border border-slate-600/50">
                {entry.category}
              </span>
            )}
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onTogglePin(entry.id)}
            className={`p-1.5 rounded-lg transition active:scale-90 ${
              entry.isPinned
                ? 'text-amber-400 hover:text-amber-300 bg-amber-400/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
            }`}
            title={entry.isPinned ? 'ยกเลิกการปักหมุด' : 'ปักหมุด'}
            aria-label="Toggle pin"
          >
            <Pin size={16} className={entry.isPinned ? 'fill-amber-400' : ''} />
          </button>
          <button
            onClick={() => onEdit(entry)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition active:scale-90"
            title="แก้ไข"
            aria-label="Edit entry"
          >
            <Edit3 size={15} />
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-700 rounded-lg transition active:scale-90"
            title="ลบ"
            aria-label="Delete entry"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Credential Box */}
      <CredentialBox
        username={entry.username}
        password={entry.password}
        url={entry.url}
      />

      {/* SOP Section */}
      {entry.notes && (
        <div className="mt-2 pt-2 border-t border-slate-700/50">
          <div className="flex items-center justify-between">
            <button
              onClick={() => (onOpenSop ? onOpenSop(entry) : setShowSopSnippet(!showSopSnippet))}
              className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 font-medium active:scale-95 transition"
            >
              <BookOpen size={14} />
              <span>ขั้นตอนทำงาน (SOP)</span>
              {onOpenSop ? (
                <ChevronRight size={14} />
              ) : showSopSnippet ? (
                <ChevronUp size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>
          </div>

          {!onOpenSop && showSopSnippet && (
            <div className="mt-2 p-2.5 bg-slate-900/90 rounded-xl text-xs text-slate-300 font-mono whitespace-pre-wrap break-words leading-relaxed border border-slate-800 max-h-36 overflow-y-auto">
              {entry.notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

