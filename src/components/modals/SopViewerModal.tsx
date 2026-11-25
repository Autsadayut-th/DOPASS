import React, { useState, useMemo } from 'react';
import { X, Copy, Check, Edit3, BookOpen, Share2, Square, CheckSquare } from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { copyToClipboard } from '../../services/clipboard';
import { parseSopBlocks, toggleSopChecklistLine, shareSopOnly } from '../../services/sopParser';

interface SopViewerModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  onClose: () => void;
  onEdit: (entry: DopasEntry) => void;
  onUpdateNotes?: (entry: DopasEntry, nextNotes: string) => void;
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

export const SopViewerModal: React.FC<SopViewerModalProps> = ({
  isOpen,
  entry,
  onClose,
  onEdit,
  onUpdateNotes,
}) => {
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState<string | null>(null);
  const [copiedBlockKey, setCopiedBlockKey] = useState<number | null>(null);

  const blocks = useMemo(() => parseSopBlocks(entry?.notes || ''), [entry?.notes]);

  const checklistStats = useMemo(() => {
    const items = blocks.filter((b) => b.type === 'checklist');
    if (items.length === 0) return null;
    const done = items.filter((b) => b.checked).length;
    return { done, total: items.length };
  }, [blocks]);

  if (!isOpen || !entry) return null;

  const handleCopySop = async () => {
    const ok = await copyToClipboard(entry.notes || '');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleShareSop = async () => {
    try {
      const method = await shareSopOnly(entry);
      setSharedMsg(
        method === 'native-share'
          ? 'เปิดหน้าต่างแชร์ SOP แล้ว (ไม่รวมรหัสผ่าน)'
          : 'คัดลอก SOP สำหรับแชร์แล้ว (ไม่รวมรหัสผ่าน)'
      );
      setTimeout(() => setSharedMsg(null), 2200);
    } catch (err: any) {
      if (err?.message && /cancel/i.test(err.message)) return;
    }
  };

  const handleCopyCodeBlock = async (code: string, blockKey: number) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopiedBlockKey(blockKey);
      setTimeout(() => setCopiedBlockKey(null), 1500);
    }
  };

  const handleToggleChecklist = (lineIndex: number) => {
    if (!onUpdateNotes) return;
    const nextNotes = toggleSopChecklistLine(entry.notes || '', lineIndex);
    onUpdateNotes(entry, nextNotes);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DAC6] dark:border-slate-800 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" size={18} />
            <h2 className="text-base font-bold text-stone-900 dark:text-slate-100 truncate">
              SOP: {entry.title}
            </h2>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handleShareSop}
              className="p-1.5 text-stone-500 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300 hover:bg-[#EFE7D8] dark:hover:bg-slate-800 rounded-lg transition active:scale-95"
              title="แชร์เฉพาะ SOP (ไม่ติดรหัสผ่าน)"
              aria-label="แชร์ SOP"
            >
              <Share2 size={16} />
            </button>
            <button
              onClick={handleCopySop}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-xs text-stone-700 dark:text-slate-300 rounded-lg transition"
              title="คัดลอกขั้นตอนทั้งหมด"
            >
              {copied ? <Check size={14} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(entry);
              }}
              className="p-1.5 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-[#EFE7D8] dark:hover:bg-slate-800 rounded-lg transition"
              title="แก้ไข"
              aria-label="แก้ไข SOP"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
              aria-label="ปิดหน้าต่าง"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Share feedback & Checklist progress */}
        {(sharedMsg || checklistStats) && (
          <div className="px-5 pt-3 space-y-2">
            {sharedMsg && (
              <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
                {sharedMsg}
              </div>
            )}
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
          </div>
        )}

        {/* Content: Ruled Notebook Sheet */}
        <div className="p-5 overflow-y-auto flex-1">
          {blocks.length === 0 ? (
            <div className="notebook-ruled border border-[#E6DCC9] dark:border-slate-800/80 rounded-xl p-4 text-sm text-stone-500 dark:text-slate-400">
              ไม่มีบันทึกขั้นตอนการทำงานสำหรับรายการนี้
            </div>
          ) : (
            <div className="notebook-ruled border border-[#E6DCC9] dark:border-slate-800/80 rounded-xl p-4 space-y-2.5 text-sm text-stone-800 dark:text-slate-200 leading-7 select-text">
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
                      className="w-full text-left flex items-start gap-2.5 p-1.5 rounded-lg hover:bg-[#EFE7D8]/70 dark:hover:bg-slate-900/90 active:scale-[0.99] transition"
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
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pt-3 pb-safe-modal sm:py-3 border-t border-[#E5DAC6] dark:border-slate-800 flex justify-end">
          <button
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
