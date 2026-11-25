import React, { useState } from 'react';
import {
  Pin,
  Edit3,
  Trash2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  KeyRound,
  Eye,
} from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { CredentialBox } from './CredentialBox';
import { getCategoryBadgeClass, getCategorySpineClass } from '../../utils/categoryColors';
import { highlightMatch } from '../../utils/highlightText';

interface EntryCardProps {
  entry: DopasEntry;
  detailed?: boolean;
  highlightQuery?: string;
  showCopyButtons?: boolean;
  onOpenDetail?: (entry: DopasEntry) => void;
  onEdit: (entry: DopasEntry) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onOpenSop?: (entry: DopasEntry) => void;
  onExpandPassword?: (entry: DopasEntry) => void;
  onCopied?: (label: string) => void;
}

function getPreviewSubtitle(entry: DopasEntry): string {
  if (entry.url?.trim()) return entry.url.trim();
  if (entry.username?.trim()) return entry.username.trim();
  if (entry.notes?.trim()) {
    const firstNonEmpty = entry.notes
      .split('\n')
      .map((line) => line.replace(/^[-*\d.\s[\]xX#`]+/, '').trim())
      .find(Boolean);
    return firstNonEmpty || '';
  }
  return '';
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  detailed = false,
  highlightQuery,
  showCopyButtons,
  onOpenDetail,
  onEdit,
  onDelete,
  onTogglePin,
  onOpenSop,
  onExpandPassword,
  onCopied,
}) => {
  const [showSopSnippet, setShowSopSnippet] = useState(false);

  const hasPassword = Boolean(entry.password?.trim());
  const hasCredentials = Boolean(
    entry.url?.trim() || entry.username?.trim() || hasPassword
  );
  const hasNotes = Boolean(entry.notes?.trim());
  const isSopOnly = !hasCredentials && hasNotes;
  const badgeClass = getCategoryBadgeClass(entry.category || '');
  const spineClass = getCategorySpineClass(entry.category || '');

  // Option A Default: Clean 2-line Scan-First Notebook Card (Tap -> Detail Sheet, Eye -> Glance Password)
  if (!detailed) {
    const subtitle = getPreviewSubtitle(entry);

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail?.(entry)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail?.(entry);
          }
        }}
        className={`cursor-pointer bg-[#FFFDF8] dark:bg-slate-900/95 border border-l-4 ${spineClass} rounded-2xl shadow-sm shadow-stone-900/5 dark:shadow-black/20 px-3.5 py-3 flex items-center justify-between gap-2.5 transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
          entry.isPinned
            ? 'border-[#E6C98B] dark:border-amber-500/35'
            : 'border-[#E5DAC6] dark:border-slate-800 hover:border-[#D5C6AA] dark:hover:border-slate-700'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          {/* Line 1: Pin indicator + Title */}
          <div className="flex items-center gap-1.5 min-w-0">
            {entry.isPinned && (
              <Pin
                size={13}
                className="text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 flex-shrink-0"
                aria-label="ปักหมุดไว้"
              />
            )}
            <h3 className="font-semibold text-stone-900 dark:text-slate-100 text-[14px] leading-snug truncate">
              {highlightMatch(entry.title, highlightQuery)}
            </h3>
          </div>

          {/* Line 2: Category badge + type icons + concise preview */}
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-slate-400 min-w-0">
            {entry.category && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-medium rounded border flex-shrink-0 ${badgeClass}`}
              >
                {entry.category}
              </span>
            )}
            {hasPassword && (
              <KeyRound
                size={11}
                className="text-amber-600 dark:text-amber-400 flex-shrink-0"
                aria-label="มีรหัสผ่าน"
              />
            )}
            {hasNotes && (
              <BookOpen
                size={11}
                className="text-indigo-600 dark:text-indigo-400 flex-shrink-0"
                aria-label="มีขั้นตอน SOP"
              />
            )}
            {subtitle && (
              <span className="font-mono truncate text-stone-600 dark:text-slate-300/90">
                {highlightMatch(subtitle, highlightQuery)}
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Single clean Glance Password button or Chevron */}
        {hasPassword && onExpandPassword ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpandPassword(entry);
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 dark:text-sky-400 active:scale-90 transition"
            title="ดูรหัสผ่านตัวใหญ่ทันที"
            aria-label={`ดูรหัสผ่านขนาดใหญ่ของ ${entry.title}`}
          >
            <Eye size={16} />
          </button>
        ) : (
          <ChevronRight
            size={16}
            className="text-stone-400 dark:text-slate-500 flex-shrink-0 mr-0.5"
            aria-hidden="true"
          />
        )}
      </div>
    );
  }

  // Detailed Inline Card View (Optional full-inline view toggle)
  return (
    <div
      className={`bg-[#FFFDF8] dark:bg-slate-900/90 border border-l-4 ${spineClass} rounded-2xl shadow-sm shadow-stone-900/5 dark:shadow-black/20 transition flex flex-col justify-between p-4 ${
        entry.isPinned
          ? 'border-[#E6C98B] dark:border-amber-500/35'
          : 'border-[#E5DAC6] dark:border-slate-800 hover:border-[#D5C6AA] dark:hover:border-slate-700'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div
          className="flex-1 min-w-0 space-y-1.5 cursor-pointer"
          onClick={() => onOpenDetail?.(entry)}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-stone-900 dark:text-slate-100 text-[15px] leading-snug break-words">
              {highlightMatch(entry.title, highlightQuery)}
            </h3>
            {entry.category && (
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md border ${badgeClass}`}
              >
                {entry.category}
              </span>
            )}
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-0.5 flex-shrink-0 -mr-1">
          <button
            onClick={() => onTogglePin(entry.id)}
            className={`p-2 rounded-xl transition active:scale-90 ${
              entry.isPinned
                ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15'
                : 'text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-[#EFE7D8] dark:hover:bg-slate-800'
            }`}
            title={entry.isPinned ? 'ยกเลิกการปักหมุด' : 'ปักหมุด'}
            aria-label="Toggle pin"
          >
            <Pin
              size={16}
              className={entry.isPinned ? 'fill-amber-500 dark:fill-amber-400' : ''}
            />
          </button>
          <button
            onClick={() => onEdit(entry)}
            className="p-2 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-[#EFE7D8] dark:hover:bg-slate-800 rounded-xl transition active:scale-90"
            title="แก้ไข"
            aria-label="Edit entry"
          >
            <Edit3 size={16} />
          </button>
          <span className="w-px h-4 bg-[#E5DAC6] dark:bg-slate-700/80 mx-0.5" aria-hidden="true" />
          <button
            onClick={() => onDelete(entry.id)}
            className="p-2 text-stone-400 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition active:scale-90"
            title="ลบ"
            aria-label="Delete entry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Credential Box (auto-hidden if SOP-only) */}
      <CredentialBox
        username={entry.username}
        password={entry.password}
        url={entry.url}
        highlightQuery={highlightQuery}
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
              : 'mt-2 pt-2 border-t border-dashed border-[#E5DAC6] dark:border-slate-800'
          }
        >
          {isSopOnly ? (
            <button
              onClick={() =>
                onOpenSop ? onOpenSop(entry) : setShowSopSnippet(!showSopSnippet)
              }
              className="w-full text-left notebook-ruled border border-[#E6DCC9] dark:border-slate-800 hover:border-indigo-400/60 dark:hover:border-indigo-500/40 rounded-xl p-3 space-y-1.5 transition active:scale-[0.99]"
            >
              <div className="flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <BookOpen size={14} />
                  <span>บันทึกขั้นตอนทำงาน (SOP)</span>
                </span>
                <ChevronRight size={14} />
              </div>
              <p className="text-xs text-stone-600 dark:text-slate-300 font-mono line-clamp-2 whitespace-pre-wrap break-words leading-6">
                {highlightMatch(entry.notes, highlightQuery)}
              </p>
            </button>
          ) : (
            <>
              <button
                onClick={() =>
                  onOpenSop ? onOpenSop(entry) : setShowSopSnippet(!showSopSnippet)
                }
                className="w-full flex items-center justify-between py-1 text-xs text-indigo-700 hover:text-indigo-600 dark:text-indigo-300 dark:hover:text-indigo-200 font-medium active:scale-[0.99] transition"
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
                <div className="mt-2 p-2.5 notebook-ruled rounded-xl text-xs text-stone-700 dark:text-slate-300 font-mono whitespace-pre-wrap break-words leading-relaxed border border-[#E6DCC9] dark:border-slate-800 max-h-36 overflow-y-auto">
                  {entry.notes}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
