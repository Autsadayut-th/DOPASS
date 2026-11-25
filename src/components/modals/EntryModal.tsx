import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Pin,
  Sparkles,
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

// Excludes visually ambiguous characters (0, O, I, l, 1) for accurate manual PC typing
const READABLE_PASSWORD_CHARS =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';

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
      textClass: 'text-emerald-400',
    };
  }
  if (password.length >= 8 && classes >= 2) {
    return {
      level: 2,
      label: 'ปานกลาง',
      barClass: 'bg-amber-400',
      textClass: 'text-amber-300',
    };
  }
  return {
    level: 1,
    label: 'อ่อน',
    barClass: 'bg-rose-500',
    textClass: 'text-rose-400',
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

  const passwordStrength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const previewBlocks = useMemo(() => (previewSop ? parseSopBlocks(notes) : []), [previewSop, notes]);

  if (!isOpen) return null;

  const showCredentials = mode === 'all' || mode === 'credential';
  const showSop = mode === 'all' || mode === 'sop';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: entry?.id,
      title: title.trim(),
      category: category.trim() || 'General',
      url: url.trim() || undefined,
      username: username.trim(),
      password: password.trim(),
      notes: notes.trim(),
      isPinned,
    });
    onClose();
  };

  const generateRandomPassword = () => {
    const chars = READABLE_PASSWORD_CHARS;
    const length = 16;
    let res = '';

    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const maxUnbiased = Math.floor(0xffffffff / chars.length) * chars.length;
      const buf = new Uint32Array(1);
      while (res.length < length) {
        crypto.getRandomValues(buf);
        if (buf[0] < maxUnbiased) {
          res += chars.charAt(buf[0] % chars.length);
        }
      }
    } else {
      for (let i = 0; i < length; i++) {
        res += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }

    setPassword(res);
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100">
              {entry ? 'แก้ไขข้อมูล' : 'เพิ่มรายการใหม่'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full hover:bg-slate-800 transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* Entry Mode Segmented Control */}
          <div
            role="tablist"
            aria-label="ประเภทข้อมูล"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-950/80 border border-slate-800 rounded-xl"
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
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form wrapper with scrollable body + sticky footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Title & Pin */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">ชื่อระบบ / ชื่องาน *</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ชื่อระบบ เช่น VPN, Server, เครื่องปริ้น"
                  className="flex-1 px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setIsPinned(!isPinned)}
                  className={`p-2.5 rounded-xl border transition ${
                    isPinned
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                  title={isPinned ? 'ปักหมุดอยู่' : 'แตะเพื่อปักหมุด'}
                  aria-label="ปักหมุดรายการ"
                >
                  <Pin size={18} className={isPinned ? 'fill-amber-400' : ''} />
                </button>
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">หมวดหมู่</label>
              <div className="flex flex-wrap gap-1.5">
                {allCategoryOptions.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setCategory(preset);
                      setShowCustomCategory(false);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      category === preset && !showCustomCategory
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomCategory((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                    showCustomCategory
                      ? 'bg-indigo-600/25 border-indigo-500/50 text-indigo-300'
                      : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:text-slate-200'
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
                  className="w-full mt-1 px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>

            {/* Credentials Section */}
            {showCredentials && (
              <div className="space-y-3 pt-1">
                {/* URL / IP */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">
                    ลิงก์เข้าระบบ / IP Address
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="เช่น 172.22.96.37 หรือ https://..."
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Username & Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Username / Account</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username หรือ Email"
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-300">Password</label>
                      <button
                        type="button"
                        onClick={generateRandomPassword}
                        title="สุ่มรหัสผ่าน 16 ตัวแบบตัด 0/O/l/1/I ออก"
                        className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1"
                      >
                        <Sparkles size={11} />
                        <span>สุ่มรหัส</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="รหัสผ่าน"
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    {/* Password Strength Indicator */}
                    {passwordStrength && (
                      <div className="pt-1 space-y-1">
                        <div className="grid grid-cols-3 gap-1">
                          {[1, 2, 3].map((step) => (
                            <span
                              key={step}
                              className={`h-1 rounded-full transition-colors ${
                                step <= passwordStrength.level
                                  ? passwordStrength.barClass
                                  : 'bg-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className={passwordStrength.textClass}>
                            ความแข็งแรง: {passwordStrength.label}
                          </span>
                          <span className="text-slate-500">{password.length} ตัว</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SOP Notes Section */}
            {showSop && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-300">
                    วิธีการทำงาน / ขั้นตอนปฏิบัติงาน (SOP)
                  </label>
                  <button
                    type="button"
                    onClick={() => setPreviewSop((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg text-[11px] text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <Heading2 size={12} className="text-indigo-400" />
                      <span>หัวข้อ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('- [ ] ')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg text-[11px] text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <CheckSquare size={12} className="text-emerald-400" />
                      <span>เช็คลิสต์</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('```bash\nคำสั่งที่นี่\n```')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg text-[11px] text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <Terminal size={12} className="text-amber-400" />
                      <span>กล่องคำสั่ง</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSopSnippet('1. ')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg text-[11px] text-slate-300 whitespace-nowrap active:scale-95 transition"
                    >
                      <ListOrdered size={12} className="text-sky-400" />
                      <span>ลำดับขั้น</span>
                    </button>
                  </div>
                )}

                {previewSop ? (
                  <div className="min-h-[112px] p-3.5 bg-slate-950/90 border border-slate-800 rounded-xl space-y-2 text-xs text-slate-200 leading-relaxed">
                    {previewBlocks.length === 0 ? (
                      <p className="text-slate-500">ยังไม่มีข้อความ SOP</p>
                    ) : (
                      previewBlocks.map((b, i) => {
                        if (b.type === 'heading') {
                          return (
                            <div key={i} className="font-bold text-indigo-300 text-sm">
                              {b.text}
                            </div>
                          );
                        }
                        if (b.type === 'code') {
                          return (
                            <pre
                              key={i}
                              className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg font-mono text-[11px] text-emerald-300 overflow-x-auto"
                            >
                              {b.code}
                            </pre>
                          );
                        }
                        if (b.type === 'checklist') {
                          return (
                            <div key={i} className="flex items-center gap-1.5">
                              <span className="text-emerald-400">{b.checked ? '☑' : '☐'}</span>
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
                    rows={mode === 'sop' ? 8 : 4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="เช่น ขั้นตอนที่ 1 ต่อเน็ต, ขั้นตอนที่ 2 รันคำสั่ง..."
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                  />
                )}
              </div>
            )}
          </div>

          {/* Sticky Submit Footer */}
          <div className="px-5 pt-3 pb-safe-modal sm:py-3 flex items-center justify-end gap-2 border-t border-slate-800 bg-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-800 rounded-xl transition"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-medium text-xs rounded-xl shadow-lg shadow-blue-500/25 transition"
            >
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
