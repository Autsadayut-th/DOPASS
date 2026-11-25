import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Pin,
  Heading2,
  CheckSquare,
  Terminal,
  ListOrdered,
  Eye,
  Pencil,
  Plus,
  KeyRound,
  BookOpen,
  Layers,
} from 'lucide-react';
import { DopasEntry } from '../../types/entry';
import { parseSopBlocks } from '../../services/sopParser';
import { getCategoryAccentBgClass } from '../../utils/categoryColors';
import { renderColorizedPassword } from './ReadablePasswordModal';

interface EntryModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  existingCategories?: string[];
  onSave: (data: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  onClose: () => void;
}

type EntryMode = 'all' | 'credential' | 'sop';

const CATEGORY_PRESETS = ['Work', 'Server', 'Personal', 'Finance', 'Social', 'Dev'];
const EMPTY_CATEGORIES: string[] = [];

export interface PasswordStrength {
  level: 1 | 2 | 3;
  label: string;
  barClass: string;
  textClass: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength | null {
  if (!password) return null;

  let classes = 0;
  if (/[a-z]/.test(password)) classes++;
  if (/[A-Z]/.test(password)) classes++;
  if (/[0-9]/.test(password)) classes++;
  if (/[^a-zA-Z0-9]/.test(password)) classes++;

  if (password.length >= 12 && classes >= 3) {
    return {
      level: 3,
      label: 'แข็งแรง',
      barClass: 'bg-emerald-500',
      textClass: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (password.length >= 8 && classes >= 2) {
    return {
      level: 2,
      label: 'ปานกลาง',
      barClass: 'bg-amber-400',
      textClass: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    level: 1,
    label: 'อ่อน',
    barClass: 'bg-rose-500',
    textClass: 'text-rose-600 dark:text-rose-400',
  };
}

export const EntryModal: React.FC<EntryModalProps> = ({
  isOpen,
  entry,
  existingCategories = EMPTY_CATEGORIES,
  onSave,
  onClose,
}) => {
  const [mode, setMode] = useState<EntryMode>('all');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [url, setUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [previewSop, setPreviewSop] = useState(false);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const allCategoryOptions = useMemo(() => {
    const merged = new Set<string>(CATEGORY_PRESETS);
    existingCategories.forEach((c) => {
      if (c && c !== 'All' && c !== 'Pinned') merged.add(c);
    });
    return Array.from(merged);
  }, [existingCategories]);

  useEffect(() => {
    setPreviewSop(false);
    if (entry) {
      setTitle(entry.title || '');
      const cat = entry.category || 'Work';
      setCategory(cat);
      setShowCustomCategory(!allCategoryOptions.includes(cat));
      setUrl(entry.url || '');
      setUsername(entry.username || '');
      setPassword(entry.password || '');
      setNotes(entry.notes || '');
      setIsPinned(!!entry.isPinned);

      const hasCreds = Boolean(entry.url?.trim() || entry.username?.trim() || entry.password?.trim());
      const hasNotes = Boolean(entry.notes?.trim());
      if (!hasCreds && hasNotes) {
        setMode('sop');
      } else if (hasCreds && !hasNotes) {
        setMode('credential');
      } else {
        setMode('all');
      }
    } else {
      setMode('all');
      setTitle('');
      setCategory('Work');
      setShowCustomCategory(false);
      setUrl('');
      setUsername('');
      setPassword('');
      setNotes('');
      setIsPinned(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const passwordStrength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const previewBlocks = useMemo(() => (previewSop ? parseSopBlocks(notes) : []), [previewSop, notes]);

  if (!isOpen) return null;

  const showCredentials = mode === 'all' || mode === 'credential';
  const showSop = mode === 'all' || mode === 'sop';
  const accentBgClass = getCategoryAccentBgClass(category || '');
  const activeCategoryLabel = category.trim() || 'General';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: entry?.id,
      title: title.trim(),
      category: activeCategoryLabel,
      url: url.trim() || undefined,
      username: username.trim(),
      password: password.trim(),
      notes: notes.trim(),
      isPinned,
    });
    onClose();
  };

  const insertSopSnippet = (snippet: string) => {
    setPreviewSop(false);
    const el = notesRef.current;
    if (!el) {
      setNotes((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }

    const start = el.selectionStart ?? notes.length;
    const end = el.selectionEnd ?? notes.length;
    const before = notes.slice(0, start);
    const after = notes.slice(end);
    const needsLeadingNewline = before.length > 0 && !before.endsWith('\n');
    const insertion = (needsLeadingNewline ? '\n' : '') + snippet;
    const next = before + insertion + after;
    setNotes(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + insertion.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={entry ? 'แก้ไขบันทึก' : 'จดบันทึกใหม่'}
    >
      <div className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp">
        {/* Live Category Color Spine Strip */}
        <div className={`h-1.5 w-full ${accentBgClass} transition-colors duration-200 flex-shrink-0`} />

        {/* Sheet Header */}
        <div className="px-4 pt-3 pb-3 border-b border-[#E5DAC6] dark:border-slate-800 space-y-2.5 flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
            >
              <X size={16} />
              <span>ยกเลิก</span>
            </button>
            <h2 className="text-sm font-bold text-stone-900 dark:text-slate-100 tracking-tight">
              {entry ? 'แก้ไขบันทึก' : 'จดบันทึกใหม่'}
            </h2>
            <button
              type="button"
              onClick={() => setIsPinned((v) => !v)}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition active:scale-90 ${
                isPinned
                  ? 'bg-amber-400/20 border-amber-500/50 text-amber-600 dark:text-amber-300'
                  : 'bg-[#F6F0E4] dark:bg-slate-800 border-[#DFD5C3] dark:border-slate-700 text-stone-400 dark:text-slate-400'
              }`}
              title={isPinned ? 'ปักหมุดอยู่' : 'แตะเพื่อปักหมุด'}
              aria-label="ปักหมุดรายการ"
            >
              <Pin size={15} className={isPinned ? 'fill-amber-500 dark:fill-amber-400' : ''} />
            </button>
          </div>

          {/* 3-Mode Segmented Control */}
          <div
            role="tablist"
            aria-label="ประเภทข้อมูล"
            className="grid grid-cols-3 gap-1 p-1 bg-[#F2EADD] dark:bg-slate-950/80 border border-[#E5DAC6] dark:border-slate-800 rounded-xl"
          >
            {[
              { id: 'all' as EntryMode, label: 'ทั้งหมด', icon: Layers },
              { id: 'credential' as EntryMode, label: 'รหัสผ่าน', icon: KeyRound },
              { id: 'sop' as EntryMode, label: 'SOP ล้วน', icon: BookOpen },
            ].map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(id)}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                      : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Body + Sticky Footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="px-4 py-4 space-y-4 overflow-y-auto flex-1">
            {/* 1. Notebook Page Heading Title + Single-Row Category Chips */}
            <div className="space-y-2.5">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ชื่อระบบ หรือ หัวข้อโน้ต..."
                aria-label="ชื่อระบบหรือหัวข้อโน้ต"
                className="w-full text-[17px] font-bold bg-transparent border-b-2 border-[#E5DAC6] dark:border-slate-700 focus:border-blue-500 pb-1.5 text-stone-900 dark:text-white placeholder:font-normal placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none transition"
              />

              {/* Horizontal Scrollable Category Pills with Color Dots */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {allCategoryOptions.map((preset) => {
                  const active = category === preset && !showCustomCategory;
                  const dotClass = active ? 'bg-white' : getCategoryAccentBgClass(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setCategory(preset);
                        setShowCustomCategory(false);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition active:scale-95 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-[#F6F0E4] dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-[#DFD5C3] dark:border-slate-700 hover:bg-[#EFE7D8] dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`} />
                      <span>{preset}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowCustomCategory((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition active:scale-95 ${
                    showCustomCategory
                      ? 'bg-indigo-600/15 border-indigo-500/50 text-indigo-700 dark:text-indigo-300'
                      : 'bg-[#F6F0E4] dark:bg-slate-800/60 border-[#DFD5C3] dark:border-slate-700/80 text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Plus size={12} />
                  <span>อื่นๆ</span>
                </button>
              </div>

              {showCustomCategory && (
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="พิมพ์ชื่อหมวดหมู่เอง..."
                  className="w-full px-3 py-2 bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>

            {/* 2. Grouped 3-in-1 Vault Credentials Card (Matches Detail Sheet) */}
            {showCredentials && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-xs font-semibold text-stone-600 dark:text-slate-400">
                    ข้อมูลเข้าระบบ (ไม่บังคับ)
                  </span>
                </div>

                <div className="rounded-2xl border border-[#E6DCC9] dark:border-slate-800 bg-[#F6F0E4] dark:bg-slate-950/75 overflow-hidden divide-y divide-[#E6DCC9] dark:divide-slate-800">
                  {/* Link / IP Row */}
                  <div className="flex items-center gap-2 px-3.5 py-2.5">
                    <label
                      htmlFor="entry-url-input"
                      className="text-xs font-semibold text-stone-500 dark:text-slate-400 w-11 flex-shrink-0"
                    >
                      Link
                    </label>
                    <input
                      id="entry-url-input"
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="172.22.96.37 หรือ https://..."
                      className="flex-1 min-w-0 bg-transparent text-stone-900 dark:text-slate-100 text-sm font-mono placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>

                  {/* Username Row */}
                  <div className="flex items-center gap-2 px-3.5 py-2.5">
                    <label
                      htmlFor="entry-user-input"
                      className="text-xs font-semibold text-stone-500 dark:text-slate-400 w-11 flex-shrink-0"
                    >
                      User
                    </label>
                    <input
                      id="entry-user-input"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username หรือ Email"
                      className="flex-1 min-w-0 bg-transparent text-stone-900 dark:text-slate-100 text-sm font-mono placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>

                  {/* Password Row + Live Colorized Preview & Strength */}
                  <div className="px-3.5 py-2.5 space-y-2">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="entry-pass-input"
                        className="text-xs font-semibold text-stone-500 dark:text-slate-400 w-11 flex-shrink-0"
                      >
                        Pass
                      </label>
                      <input
                        id="entry-pass-input"
                        type="text"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="รหัสผ่าน"
                        className="flex-1 min-w-0 bg-transparent text-stone-900 dark:text-slate-100 text-sm font-mono placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none"
                      />
                      {password && (
                        <button
                          type="button"
                          onClick={() => setPassword('')}
                          aria-label="ล้างรหัสผ่าน"
                          className="p-1 text-stone-400 hover:text-stone-700 dark:text-slate-500 dark:hover:text-slate-200 rounded-md transition"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {passwordStrength && (
                      <div className="pt-2 border-t border-dashed border-[#DFD5C3] dark:border-slate-800 space-y-1.5">
                        <div
                          data-testid="entry-password-preview"
                          className="font-mono text-sm tracking-[0.12em] break-all text-center py-1.5 px-2 rounded-xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E6DCC9]/80 dark:border-slate-800"
                        >
                          {renderColorizedPassword(password)}
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <div className="grid grid-cols-3 gap-1 flex-1 max-w-[120px]">
                            {[1, 2, 3].map((step) => (
                              <span
                                key={step}
                                className={`h-1 rounded-full transition-colors ${
                                  step <= passwordStrength.level
                                    ? passwordStrength.barClass
                                    : 'bg-[#E5DAC6] dark:bg-slate-800'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={`font-medium ${passwordStrength.textClass}`}>
                            {passwordStrength.label} ({password.length} ตัว)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Ruled-Paper SOP Writing Pad */}
            {showSop && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label className="text-xs font-semibold text-stone-600 dark:text-slate-400">
                    วิธีการทำงาน / ขั้นตอนปฏิบัติงาน (SOP)
                  </label>
                  <button
                    type="button"
                    onClick={() => setPreviewSop((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-medium text-stone-700 dark:text-slate-300 transition"
                  >
                    {previewSop ? (
                      <>
                        <Pencil size={11} />
                        <span>แก้ไข</span>
                      </>
                    ) : (
                      <>
                        <Eye size={11} />
                        <span>ดูตัวอย่าง</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Insert Toolbar */}
                {!previewSop && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('## หัวข้อขั้นตอน')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700/70 rounded-lg text-[11px] text-stone-700 dark:text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <Heading2 size={12} className="text-indigo-600 dark:text-indigo-400" />
                      <span>หัวข้อ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('- [ ] ')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700/70 rounded-lg text-[11px] text-stone-700 dark:text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <CheckSquare size={12} className="text-emerald-600 dark:text-emerald-400" />
                      <span>เช็คลิสต์</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('```bash\nคำสั่งที่นี่\n```')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700/70 rounded-lg text-[11px] text-stone-700 dark:text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <Terminal size={12} className="text-amber-600 dark:text-amber-400" />
                      <span>กล่องคำสั่ง</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('1. ')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#DFD5C3] dark:border-slate-700/70 rounded-lg text-[11px] text-stone-700 dark:text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <ListOrdered size={12} className="text-blue-600 dark:text-sky-400" />
                      <span>ลำดับขั้น</span>
                    </button>
                  </div>
                )}

                {previewSop ? (
                  <div className="min-h-[120px] p-3.5 notebook-ruled border border-[#DFD5C3] dark:border-slate-800 rounded-2xl space-y-2 text-xs text-stone-800 dark:text-slate-200 leading-7">
                    {previewBlocks.length === 0 ? (
                      <p className="text-stone-400 dark:text-slate-500">ยังไม่มีข้อความ SOP</p>
                    ) : (
                      previewBlocks.map((b, i) => {
                        if (b.type === 'heading') {
                          return (
                            <div key={i} className="font-bold text-indigo-700 dark:text-indigo-300 text-sm">
                              {b.text}
                            </div>
                          );
                        }
                        if (b.type === 'code') {
                          return (
                            <pre
                              key={i}
                              className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed"
                            >
                              {b.code}
                            </pre>
                          );
                        }
                        if (b.type === 'checklist') {
                          return (
                            <div key={i} className="flex items-center gap-1.5">
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {b.checked ? '☑' : '☐'}
                              </span>
                              <span>{b.text}</span>
                            </div>
                          );
                        }
                        return <div key={i}>{b.text}</div>;
                      })
                    )}
                  </div>
                ) : (
                  <textarea
                    ref={notesRef}
                    rows={mode === 'sop' ? 9 : 5}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="เช่น ขั้นตอนที่ 1 ต่อเน็ต, ขั้นตอนที่ 2 รันคำสั่ง..."
                    className="w-full px-3.5 py-2.5 notebook-ruled border border-[#DFD5C3] dark:border-slate-700 rounded-2xl text-stone-800 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/40 leading-7"
                  />
                )}
              </div>
            )}
          </div>

          {/* Sticky Submit Footer */}
          <div className="px-4 pt-3 pb-safe-modal sm:py-3 flex items-center justify-between gap-2 border-t border-[#E5DAC6] dark:border-slate-800 bg-[#FFFDF8] dark:bg-slate-900">
            <span className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
              {title.trim() ? `หมวด: ${activeCategoryLabel}` : 'กรอกชื่อเรื่องเพื่อบันทึก'}
            </span>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 active:scale-95 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-500/25 transition"
            >
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
