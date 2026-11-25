import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Pin,
  Copy,
  Check,
  ExternalLink,
  Maximize2,
  BookOpen,
  Share2,
  Edit3,
  Trash2,
  Square,
  CheckSquare,
} from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { copyToClipboard } from '../../services/clipboard';
import { getSettings } from '../../services/settings';
import { parseSopBlocks, toggleSopChecklistLine, shareSopOnly } from '../../services/sopParser';
import { getCategoryBadgeClass } from '../../utils/categoryColors';
import { renderColorizedPassword } from './ReadablePasswordModal';

interface EntryDetailModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  showCopyButtons?: boolean;
  onClose: () => void;
  onEdit: (entry: DopasEntry) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onExpandPassword?: (entry: DopasEntry) => void;
  onUpdateNotes?: (entry: DopasEntry, nextNotes: string) => void;
  onCopied?: (label: string) => void;
  onNotify?: (msg: string) => void;
}

const IPV4_OR_HOST_RE = /^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/;

function resolveSafeHref(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|ssh:\/\/)/i.test(trimmed)) return trimmed;
  if (IPV4_OR_HOST_RE.test(trimmed)) return `http://${trimmed}`;
  return null;
}

function renderInlineText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 bg-[#EFE7D8] dark:bg-slate-800 text-amber-800 dark:text-amber-300 rounded-md font-mono text-[12px] border border-[#DFD5C3] dark:border-slate-700/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  isOpen,
  entry,
  showCopyButtons,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onExpandPassword,
  onUpdateNotes,
  onCopied,
  onNotify,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedBlockKey, setCopiedBlockKey] = useState<number | null>(null);

  useEffect(() => {
    setCopiedKey(null);
    setCopiedBlockKey(null);
  }, [isOpen, entry?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const blocks = useMemo(() => parseSopBlocks(entry?.notes || ''), [entry?.notes]);

  const checklistStats = useMemo(() => {
    const items = blocks.filter((b) => b.type === 'checklist');
    if (items.length === 0) return null;
    const done = items.filter((b) => b.checked).length;
    return { done, total: items.length };
  }, [blocks]);

  if (!isOpen || !entry) return null;

  const cleanUrl = entry.url?.trim() || '';
  const cleanUser = entry.username?.trim() || '';
  const cleanPass = entry.password?.trim() || '';
  const hasNotes = Boolean(entry.notes?.trim());
  const canCopy = showCopyButtons ?? getSettings().showCopyButtons;
  const safeHref = resolveSafeHref(cleanUrl);
  const badgeClass = getCategoryBadgeClass(entry.category || '');

  const markCopied = (key: string, label: string) => {
    setCopiedKey(key);
    onCopied?.(label);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const handleCopyField = async (key: 'url' | 'user' | 'pass' | 'sop', value: string, label: string) => {
    if (!value) return;
    if (key === 'pass') {
      const { clipboardClearSeconds } = getSettings();
      const ok = await copyToClipboard(value, { autoClearSeconds: clipboardClearSeconds });
      if (ok) {
        markCopied(
          key,
          clipboardClearSeconds > 0 ? `รหัสผ่าน (ล้างใน ${clipboardClearSeconds} วิ)` : 'รหัสผ่าน'
        );
      }
      return;
    }
    const ok = await copyToClipboard(value);
    if (ok) markCopied(key, label);
  };

  const handleCopyCodeBlock = async (code: string, blockKey: number) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopiedBlockKey(blockKey);
      onCopied?.('คำสั่ง');
      setTimeout(() => setCopiedBlockKey(null), 1500);
    }
  };

  const handleShareSop = async () => {
    try {
      const method = await shareSopOnly(entry);
      onNotify?.(
        method === 'native-share'
          ? 'เปิดหน้าต่างแชร์ SOP แล้ว (ไม่รวมรหัสผ่าน)'
          : 'คัดลอก SOP สำหรับแชร์แล้ว (ไม่รวมรหัสผ่าน)'
      );
    } catch (err: unknown) {
      if (err instanceof Error && /cancel/i.test(err.message)) return;
      onNotify?.(err instanceof Error ? err.message : 'ไม่สามารถแชร์ SOP ได้');
    }
  };

  const handleToggleChecklist = (lineIndex: number) => {
    if (!onUpdateNotes) return;
    const nextNotes = toggleSopChecklistLine(entry.notes || '', lineIndex);
    onUpdateNotes(entry, nextNotes);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`รายละเอียด ${entry.title}`}
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden w-10 h-1 rounded-full bg-stone-300 dark:bg-slate-700 mx-auto mt-2.5 mb-0.5 flex-shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5DAC6] dark:border-slate-800 gap-2">
          <div className="min-w-0 flex-1 flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-stone-900 dark:text-slate-100 break-words leading-snug">
              {entry.title}
            </h2>
            {entry.category && (
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md border flex-shrink-0 ${badgeClass}`}
              >
                {entry.category}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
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
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="p-2 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Link & Username Card */}
          {(cleanUrl || cleanUser) && (
            <div className="bg-[#F6F0E4] dark:bg-slate-950/70 border border-[#E6DCC9] dark:border-slate-800 rounded-xl p-3.5 space-y-2.5 text-sm">
              {cleanUrl && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs text-stone-500 dark:text-slate-400 font-medium w-10 flex-shrink-0">
                      Link:
                    </span>
                    {safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-blue-700 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 truncate min-w-0"
                      >
                        <span className="truncate">{cleanUrl}</span>
                        <ExternalLink size={12} className="flex-shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs font-mono text-stone-700 dark:text-slate-300 truncate select-all">
                        {cleanUrl}
                      </span>
                    )}
                  </div>
                  {canCopy && (
                    <button
                      type="button"
                      onClick={() => handleCopyField('url', cleanUrl, 'ลิงก์ / IP')}
                      className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700 active:scale-95 text-[11px] font-medium text-stone-700 dark:text-slate-200 rounded-lg transition"
                      aria-label="Copy Link"
                    >
                      {copiedKey === 'url' ? (
                        <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy size={12} />
                      )}
                      <span>{copiedKey === 'url' ? 'แล้ว' : 'คัดลอก'}</span>
                    </button>
                  )}
                </div>
              )}

              {cleanUser && (
                <div
                  className={`flex items-center justify-between gap-2 ${
                    cleanUrl ? 'pt-2.5 border-t border-[#E6DCC9] dark:border-slate-800/80' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs text-stone-500 dark:text-slate-400 font-medium w-10 flex-shrink-0">
                      User:
                    </span>
                    <span className="font-mono text-stone-900 dark:text-slate-100 truncate select-all">
                      {cleanUser}
                    </span>
                  </div>
                  {canCopy && (
                    <button
                      type="button"
                      onClick={() => handleCopyField('user', cleanUser, 'Username')}
                      className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700 active:scale-95 text-[11px] font-medium text-stone-700 dark:text-slate-200 rounded-lg transition"
                      aria-label="Copy Username"
                    >
                      {copiedKey === 'user' ? (
                        <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy size={12} />
                      )}
                      <span>{copiedKey === 'user' ? 'แล้ว' : 'คัดลอก'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Large Colorized Password Card */}
          {cleanPass && (
            <div className="bg-[#F7F2E7] dark:bg-slate-950 border border-[#E6DCC9] dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">
                  รหัสผ่าน ({Array.from(cleanPass).length} ตัวอักษร)
                </span>
                <div className="flex items-center gap-1.5">
                  {onExpandPassword && (
                    <button
                      type="button"
                      onClick={() => onExpandPassword(entry)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-blue-700 dark:text-sky-300 bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 transition"
                      title="ดูตารางลำดับตัวอักษร 1..N"
                      aria-label="ขยายดูรหัสผ่านขนาดใหญ่"
                    >
                      <Maximize2 size={12} />
                      <span>ตารางลำดับ</span>
                    </button>
                  )}
                  {canCopy && (
                    <button
                      type="button"
                      onClick={() => handleCopyField('pass', cleanPass, 'รหัสผ่าน')}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white active:scale-95 transition"
                      aria-label="Copy Password"
                    >
                      {copiedKey === 'pass' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedKey === 'pass' ? 'คัดลอกแล้ว' : 'คัดลอกรหัส'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div
                data-testid="detail-password-display"
                className="font-mono text-xl tracking-[0.14em] leading-relaxed break-all text-center py-1 select-all"
              >
                {renderColorizedPassword(cleanPass)}
              </div>

              <div className="pt-2 border-t border-[#E6DCC9] dark:border-slate-800/80 flex items-center justify-center gap-4 text-[10px]">
                <span className="flex items-center gap-1 text-stone-600 dark:text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-900 dark:bg-slate-100" />
                  ตัวอักษร
                </span>
                <span className="flex items-center gap-1 text-blue-600 dark:text-sky-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400" />
                  ตัวเลข
                </span>
                <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                  สัญลักษณ์
                </span>
              </div>
            </div>
          )}

          {/* SOP Ruled Notebook Section */}
          {hasNotes && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <BookOpen size={14} />
                  <span>บันทึกขั้นตอนทำงาน (SOP)</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyField('sop', entry.notes || '', 'ขั้นตอน SOP')}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-medium text-stone-700 dark:text-slate-300 active:scale-95 transition"
                >
                  {copiedKey === 'sop' ? (
                    <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy size={12} />
                  )}
                  <span>{copiedKey === 'sop' ? 'Copied!' : 'Copy SOP'}</span>
                </button>
              </div>

              {checklistStats && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400">
                    <span>ความคืบหน้าเช็คลิสต์</span>
                    <span className="text-indigo-700 dark:text-indigo-300 font-medium">
                      {checklistStats.done}/{checklistStats.total} ขั้นตอน
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#EAE1CF] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-200"
                      style={{ width: `${(checklistStats.done / checklistStats.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="notebook-ruled border border-[#E6DCC9] dark:border-slate-800/80 rounded-xl p-4 space-y-2 text-sm text-stone-800 dark:text-slate-200 leading-7 select-text">
                {blocks.map((block, idx) => {
                  if (block.type === 'heading') {
                    const sizeClass =
                      block.level === 1
                        ? 'text-base font-bold text-stone-900 dark:text-white pt-1'
                        : block.level === 2
                        ? 'text-sm font-bold text-indigo-700 dark:text-indigo-300 pt-1'
                        : 'text-xs font-bold uppercase tracking-wide text-stone-600 dark:text-slate-300 pt-1';
                    return (
                      <div key={idx} className={sizeClass}>
                        {renderInlineText(block.text)}
                      </div>
                    );
                  }

                  if (block.type === 'code') {
                    const isCopied = copiedBlockKey === block.startLine;
                    return (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden my-1 shadow-sm"
                      >
                        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/80 border-b border-slate-800">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            {block.language}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCodeBlock(block.code, block.startLine)}
                            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-700/80 hover:bg-slate-700 text-[11px] text-slate-200 active:scale-95 transition"
                            aria-label="คัดลอกชุดคำสั่ง"
                          >
                            {isCopied ? (
                              <>
                                <Check size={12} className="text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={12} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-3 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                          <code>{block.code}</code>
                        </pre>
                      </div>
                    );
                  }

                  if (block.type === 'checklist') {
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleToggleChecklist(block.lineIndex)}
                        disabled={!onUpdateNotes}
                        className="w-full text-left flex items-start gap-2.5 p-1 rounded-lg hover:bg-[#EFE7D8]/70 dark:hover:bg-slate-800/70 active:scale-[0.99] transition"
                        aria-pressed={block.checked}
                      >
                        {block.checked ? (
                          <CheckSquare
                            size={17}
                            className="text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0"
                          />
                        ) : (
                          <Square
                            size={17}
                            className="text-stone-400 dark:text-slate-500 mt-1 flex-shrink-0"
                          />
                        )}
                        <span
                          className={`text-sm break-words ${
                            block.checked
                              ? 'line-through text-stone-400 dark:text-slate-500'
                              : 'text-stone-800 dark:text-slate-200'
                          }`}
                        >
                          {renderInlineText(block.text)}
                        </span>
                      </button>
                    );
                  }

                  if (block.type === 'list') {
                    const isBullet = block.marker === '-' || block.marker === '*';
                    return (
                      <div key={idx} className="flex items-start gap-2 pl-1">
                        <span className="text-indigo-600 dark:text-indigo-400 font-mono text-xs mt-1.5 flex-shrink-0">
                          {isBullet ? '•' : block.marker}
                        </span>
                        <span className="break-words">{renderInlineText(block.text)}</span>
                      </div>
                    );
                  }

                  return (
                    <p key={idx} className="break-words whitespace-pre-wrap">
                      {renderInlineText(block.text)}
                    </p>
                  );
                })}
              </div>
            </div>
          )}

          {!cleanUrl && !cleanUser && !cleanPass && !hasNotes && (
            <div className="text-center py-6 text-xs text-stone-500 dark:text-slate-400">
              ยังไม่มีข้อมูลรหัสผ่านหรือบันทึก SOP ในรายการนี้
            </div>
          )}
        </div>

        {/* Footer Actions (Delete safely separated on the left) */}
        <div className="px-5 pt-3 pb-safe-modal sm:py-3 border-t border-[#E5DAC6] dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl text-xs font-medium transition active:scale-95"
            aria-label="ลบรายการ"
          >
            <Trash2 size={14} />
            <span>ลบ</span>
          </button>

          <div className="flex items-center gap-2">
            {hasNotes && (
              <button
                type="button"
                onClick={handleShareSop}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-200 text-xs font-medium rounded-xl transition active:scale-95"
                title="แชร์เฉพาะ SOP (ไม่รวมรหัสผ่าน)"
              >
                <Share2 size={14} />
                <span>แชร์ SOP</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(entry);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-sm transition active:scale-95"
            >
              <Edit3 size={14} />
              <span>แก้ไข</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
