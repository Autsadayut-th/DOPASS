import React, { useState, useEffect } from 'react';
import { X, Pin, Sparkles } from 'lucide-react';
import { DopasEntry } from '../../types/entry';

interface EntryModalProps {
  isOpen: boolean;
  entry?: DopasEntry;
  onSave: (data: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  onClose: () => void;
}

const CATEGORY_PRESETS = ['Work', 'Server', 'Personal', 'Finance', 'Social', 'Dev'];

export const EntryModal: React.FC<EntryModalProps> = ({
  isOpen,
  entry,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [url, setUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    if (entry) {
      setTitle(entry.title || '');
      setCategory(entry.category || 'Work');
      setUrl(entry.url || '');
      setUsername(entry.username || '');
      setPassword(entry.password || '');
      setNotes(entry.notes || '');
      setIsPinned(!!entry.isPinned);
    } else {
      setTitle('');
      setCategory('Work');
      setUrl('');
      setUsername('');
      setPassword('');
      setNotes('');
      setIsPinned(false);
    }
  }, [entry, isOpen]);

  if (!isOpen) return null;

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
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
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

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-slate-100">
            {entry ? 'แก้ไขข้อมูล' : 'เพิ่มรายการใหม่'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Title & Pin */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">ชื่อระบบ / ชื่องาน *</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ชื่อระบบ เช่น VPN, Server, Email กลาง"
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
              >
                <Pin size={18} className={isPinned ? 'fill-amber-400' : ''} />
              </button>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">หมวดหมู่</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCategory(preset)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    category === preset
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="หรือพิมพ์ชื่อหมวดหมู่เอง..."
              className="w-full mt-1 px-3 py-1.5 bg-slate-800/60 border border-slate-700/60 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* URL */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">ลิงก์เข้าระบบ (URL / Host)</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://... หรือ ssh://..."
              className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={generateRandomPassword}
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
            </div>
          </div>

          {/* SOP Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              วิธีการทำงาน / ขั้นตอนปฏิบัติงาน (SOP)
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="เช่น ขั้นตอนที่ 1 ต่อเน็ต, ขั้นตอนที่ 2 รันคำสั่ง..."
              className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-3 pb-safe-modal sm:pb-0 flex items-center justify-end gap-2 border-t border-slate-800">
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

