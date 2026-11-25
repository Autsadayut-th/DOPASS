import React, { useState, useEffect } from 'react';
import {
  Pin,
  Edit3,
  Trash2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  KeyRound,
} from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { CredentialBox } from './CredentialBox';
import { getCategoryBadgeClass } from '../../utils/categoryColors';

interface EntryCardProps {
  entry: DopasEntry;
  compact?: boolean;
  showCopyButtons?: boolean;
  onEdit: (entry: DopasEntry) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onOpenSop?: (entry: DopasEntry) => void;
  onExpandPassword?: (entry: DopasEntry) => void;
  onCopied?: (label: string) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  compact = false,
  showCopyButtons,
  onEdit,
  onDelete,
  onTogglePin,
  onOpenSop,
  onExpandPassword,
  onCopied,
}) => {
  const [expandedInCompact, setExpandedInCompact] = useState(false);
  const [showSopSnippet, setShowSopSnippet] = useState(false);

  useEffect(() => {
    setExpandedInCompact(false);
  }, [compact]);

  const hasCredentials = Boolean(
    entry.url?.trim() || entry.username?.trim() || entry.password?.trim()
  );
  const hasNotes = Boolean(entry.notes?.trim());
  const isSopOnly = !hasCredentials && hasNotes;
  const isBodyVisible = !compact || expandedInCompact;
  const badgeClass = getCategoryBadgeClass(entry.category || '');

  return (
    <div
      className={`bg-slate-800/90 border rounded-2xl shadow-sm transition flex flex-col justify-between ${
        entry.isPinned
          ? 'border-amber-500/30 hover:border-amber-500/50'
          : 'border-slate-700/80 hover:border-slate-600'
      } ${compact && !expandedInCompact ? 'px-4 py-3' : 'p-4'}`}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex-1 min-w-0 space-y-1.5 ${compact ? 'cursor-pointer' : ''}`}
          onClick={compact ? () => setExpandedInCompact((v) => !v) : undefined}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-100 text-[15px] leading-snug break-words">
              {entry.title}
            </h3>
            {entry.category && (
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md border ${badgeClass}`}
              >
                {entry.category}
              </span>
            )}
          </div>

          {/* Compact meta hint */}
          {compact && !expandedInCompact && (
            <div className="flex items-center gap-2 text-[11px] text-slate-400 truncate">
              {entry.username?.trim() && (
                <span className="font-mono text-slate-300 truncate max-w-[140px]">
                  {entry.username}
                </span>
              )}
              {!entry.username?.trim() && entry.url?.trim() && (
                <span className="font-mono text-blue-300/90 truncate max-w-[140px]">
                  {entry.url}
                </span>
              )}
              {hasCredentials && (
                <span className="inline-flex items-center gap-0.5 text-amber-300/80">
                  <KeyRound size={11} />
                </span>
              )}
              {hasNotes && (
                <span className="inline-flex items-center gap-0.5 text-indigo-300/90">
                  <BookOpen size={11} />
                  <span>SOP</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action icons with comfortable thumb touch targets & separated Delete */}
        <div className="flex items-center gap-0.5 flex-shrink-0 -mr-1">
          {compact && (
            <button
              onClick={() => setExpandedInCompact((v) => !v)}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80 rounded-xl transition active:scale-90"
              title={expandedInCompact ? 'ย่อรายการ' : 'ขยายดูรายละเอียด'}
              aria-label={expandedInCompact ? 'Collapse entry' : 'Expand entry'}
            >
              {expandedInCompact ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
          <button
            onClick={() => onTogglePin(entry.id)}
            className={`p-2 rounded-xl transition active:scale-90 ${
              entry.isPinned
                ? 'text-amber-400 hover:text-amber-300 bg-amber-400/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/80'
            }`}
            title={entry.isPinned ? 'ยกเลิกการปักหมุด' : 'ปักหมุด'}
            aria-label="Toggle pin"
          >
            <Pin size={16} className={entry.isPinned ? 'fill-amber-400' : ''} />
          </button>
          <button
            onClick={() => onEdit(entry)}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80 rounded-xl transition active:scale-90"
            title="แก้ไข"
            aria-label="Edit entry"
          >
            <Edit3 size={16} />
          </button>
          <span className="w-px h-4 bg-slate-700/80 mx-0.5" aria-hidden="true" />
          <button
            onClick={() => onDelete(entry.id)}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition active:scale-90"
            title="ลบ"
            aria-label="Delete entry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Expandable Body */}
      {isBodyVisible && (
        <>
          {/* Credential Box (auto-hidden if SOP-only) */}
          <CredentialBox
            username={entry.username}
            password={entry.password}
            url={entry.url}
            showCopyButtons={showCopyButtons}
            onCopied={onCopied}
            onExpandPassword={
              onExpandPassword ? () => onExpandPassword(entry) : undefined
            }
          />

          {/* SOP Section */}
          {hasNotes && (
            <div
              className={
                isSopOnly
                  ? 'mt-2.5'
                  : 'mt-2 pt-2 border-t border-slate-700/50'
              }
            >
              {isSopOnly ? (
                <button
                  onClick={() =>
                    onOpenSop ? onOpenSop(entry) : setShowSopSnippet(!showSopSnippet)
                  }
                  className="w-full text-left bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-3 space-y-1.5 transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between text-xs text-indigo-300 font-medium">
                    <span className="flex items-center gap-1.5">
                      <BookOpen size={14} />
                      <span>ขั้นตอนทำงาน (SOP)</span>
                    </span>
                    <ChevronRight size={14} />
                  </div>
                  <p className="text-xs text-slate-400 font-mono line-clamp-2 whitespace-pre-wrap break-words leading-relaxed">
                    {entry.notes}
                  </p>
                </button>
              ) : (
                <>
                  <button
                    onClick={() =>
                      onOpenSop ? onOpenSop(entry) : setShowSopSnippet(!showSopSnippet)
                    }
                    className="w-full flex items-center justify-between py-1 text-xs text-indigo-300 hover:text-indigo-200 font-medium active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <BookOpen size={14} />
                      <span>ขั้นตอนทำงาน (SOP)</span>
                    </span>
                    {onOpenSop ? (
                      <ChevronRight size={14} />
                    ) : showSopSnippet ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    )}
                  </button>

                  {!onOpenSop && showSopSnippet && (
                    <div className="mt-2 p-2.5 bg-slate-900/90 rounded-xl text-xs text-slate-300 font-mono whitespace-pre-wrap break-words leading-relaxed border border-slate-800 max-h-36 overflow-y-auto">
                      {entry.notes}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
