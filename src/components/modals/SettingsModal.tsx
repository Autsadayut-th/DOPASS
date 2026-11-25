import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Lock,
  Timer,
  EyeOff,
  Copy,
  Sun,
  Moon,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  AppSettings,
  AppTheme,
  ClipboardClearSeconds,
  saveSettings,
  enableAppPin,
  disableAppPin,
  verifyAppPin,
} from '../../services/settings';
import { applyScreenshotProtection } from '../../services/privacy';
import { applyAppTheme } from '../../services/theme';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onSettingsChange: (next: AppSettings) => void;
  onClose: () => void;
}

const CLIPBOARD_OPTIONS: { value: ClipboardClearSeconds; label: string }[] = [
  { value: 0, label: 'ปิด' },
  { value: 30, label: '30 วินาที' },
  { value: 60, label: '60 วินาที' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onSettingsChange,
  onClose,
}) => {
  const [pinMode, setPinMode] = useState<'idle' | 'setup' | 'disable'>('idle');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPinMode('idle');
      setPinInput('');
      setPinConfirm('');
      setStatusMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleThemeChange = async (theme: AppTheme) => {
    const next = saveSettings({ theme });
    onSettingsChange(next);
    await applyAppTheme(theme);
    setStatusMsg({
      type: 'success',
      text: theme === 'paper' ? 'เปลี่ยนเป็นธีมสมุดกระดาษครีมแล้ว' : 'เปลี่ยนเป็นธีมสมุดดาร์กแล้ว',
    });
  };

  const handleClipboardChange = (seconds: ClipboardClearSeconds) => {
    const next = saveSettings({ clipboardClearSeconds: seconds });
    onSettingsChange(next);
    setStatusMsg({
      type: 'success',
      text:
        seconds === 0
          ? 'ปิดการล้างคลิปบอร์ดอัตโนมัติแล้ว'
          : `ตั้งเวลาล้างคลิปบอร์ดอัตโนมัติ ${seconds} วินาทีหลังคัดลอกรหัสผ่าน`,
    });
  };

  const handleScreenshotToggle = async () => {
    const nextEnabled = !settings.screenshotProtection;
    const next = saveSettings({ screenshotProtection: nextEnabled });
    onSettingsChange(next);
    await applyScreenshotProtection(nextEnabled);
    setStatusMsg({
      type: 'success',
      text: nextEnabled
        ? 'เปิดป้องกันการแคปหน้าจอแล้ว (มีผลบนแอป Android)'
        : 'ปิดป้องกันการแคปหน้าจอแล้ว',
    });
  };

  const handleCopyButtonsToggle = () => {
    const nextShow = !settings.showCopyButtons;
    const next = saveSettings({ showCopyButtons: nextShow });
    onSettingsChange(next);
    setStatusMsg({
      type: 'success',
      text: nextShow
        ? 'แสดงปุ่มคัดลอก (Copy) แล้ว'
        : 'ซ่อนปุ่มคัดลอกเพื่อเพิ่มพื้นที่อ่านแล้ว',
    });
  };

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    if (trimmed.length < 4 || trimmed.length > 12) {
      setStatusMsg({ type: 'error', text: 'รหัส PIN ต้องมีความยาว 4–12 ตัวอักษร' });
      return;
    }
    if (trimmed !== pinConfirm.trim()) {
      setStatusMsg({ type: 'error', text: 'รหัส PIN ทั้งสองช่องไม่ตรงกัน' });
      return;
    }

    setBusy(true);
    try {
      const next = await enableAppPin(pinInput);
      onSettingsChange(next);
      setPinMode('idle');
      setPinInput('');
      setPinConfirm('');
      setStatusMsg({ type: 'success', text: 'เปิดใช้งานการล็อกแอปด้วยรหัส PIN เรียบร้อยแล้ว' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'ไม่สามารถตั้งรหัส PIN ได้' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const ok = await verifyAppPin(pinInput);
      if (!ok) {
        setStatusMsg({ type: 'error', text: 'รหัส PIN ปัจจุบันไม่ถูกต้อง' });
        return;
      }
      const next = disableAppPin();
      onSettingsChange(next);
      setPinMode('idle');
      setPinInput('');
      setStatusMsg({ type: 'success', text: 'ปิดการใช้งานล็อกแอปด้วยรหัส PIN แล้ว' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DAC6] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Shield className="text-emerald-600 dark:text-emerald-400" size={18} />
            <h2 className="text-base font-bold text-stone-900 dark:text-slate-100">
              ตั้งค่าสมุดจดและความปลอดภัย
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="ปิดหน้าต่างตั้งค่า"
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
              }`}
            >
              {statusMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* 0. Notebook Theme Switcher */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 space-y-2.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-100">
                {settings.theme === 'paper' ? (
                  <Sun size={14} className="text-amber-600" />
                ) : (
                  <Moon size={14} className="text-indigo-400" />
                )}
                <span>ธีมสมุดจด (Theme)</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                เลือกโทนสมุดกระดาษถนอมสายตา หรือโทนสมุดดาร์กสำหรับที่มืด
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleThemeChange('paper')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-medium border transition active:scale-95 ${
                  settings.theme === 'paper'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                    : 'bg-[#FFFDF8] dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-[#DFD5C3] dark:border-slate-700 hover:bg-[#EFE7D8] dark:hover:bg-slate-700'
                }`}
              >
                <Sun size={14} />
                <span>สมุดกระดาษครีม</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-medium border transition active:scale-95 ${
                  settings.theme === 'dark'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                    : 'bg-[#FFFDF8] dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-[#DFD5C3] dark:border-slate-700 hover:bg-[#EFE7D8] dark:hover:bg-slate-700'
                }`}
              >
                <Moon size={14} />
                <span>สมุดดาร์ก</span>
              </button>
            </div>
          </div>

          {/* 1. Optional App PIN Lock */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-100">
                  <Lock size={14} className="text-blue-600 dark:text-blue-400" />
                  <span>ล็อกแอปด้วยรหัส PIN</span>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-slate-400">
                  ถามรหัส PIN ทุกครั้งเมื่อเปิดแอปหรือกลับเข้าแอป (ปิดเป็นค่าเริ่มต้น)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatusMsg(null);
                  setPinInput('');
                  setPinConfirm('');
                  if (pinMode !== 'idle') {
                    setPinMode('idle');
                  } else {
                    setPinMode(settings.pinEnabled ? 'disable' : 'setup');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex-shrink-0 ${
                  settings.pinEnabled
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    : 'bg-[#EAE1CF] dark:bg-slate-700 text-stone-700 dark:text-slate-200 hover:bg-[#E0D4BD] dark:hover:bg-slate-600'
                }`}
              >
                {settings.pinEnabled ? 'เปิดอยู่ (ปิด)' : 'ตั้งรหัส PIN'}
              </button>
            </div>

            {pinMode === 'setup' && (
              <form
                onSubmit={handleSaveNewPin}
                className="space-y-2 pt-2 border-t border-[#E6DCC9] dark:border-slate-700/60"
              >
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={12}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="ตั้งรหัส PIN (4–12 หลัก)"
                  className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={12}
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value)}
                  placeholder="ยืนยันรหัส PIN อีกครั้ง"
                  className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPinMode('idle')}
                    className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-medium rounded-lg"
                  >
                    {busy ? 'กำลังบันทึก...' : 'บันทึกรหัส PIN'}
                  </button>
                </div>
              </form>
            )}

            {pinMode === 'disable' && (
              <form
                onSubmit={handleConfirmDisablePin}
                className="space-y-2 pt-2 border-t border-[#E6DCC9] dark:border-slate-700/60"
              >
                <input
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="กรอกรหัส PIN ปัจจุบันเพื่อปิดล็อก"
                  className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPinMode('idle')}
                    className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-medium rounded-lg"
                  >
                    {busy ? 'กำลังตรวจสอบ...' : 'ยืนยันปิดล็อก PIN'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 2. Auto-Clear Clipboard Timer */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 space-y-2.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-100">
                <Timer size={14} className="text-amber-600 dark:text-amber-400" />
                <span>ล้างคลิปบอร์ดอัตโนมัติ</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                ล้างรหัสผ่านออกจากคลิปบอร์ดอัตโนมัติหลังกด Copy
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CLIPBOARD_OPTIONS.map((opt) => {
                const active = settings.clipboardClearSeconds === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleClipboardChange(opt.value)}
                    className={`py-2 rounded-xl text-xs font-medium transition active:scale-95 ${
                      active
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                        : 'bg-[#FFFDF8] dark:bg-slate-900 text-stone-700 dark:text-slate-300 border border-[#DFD5C3] dark:border-slate-700/70 hover:bg-[#EFE7D8] dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Show/Hide Copy Buttons on Cards */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-100">
                <Copy size={14} className="text-blue-600 dark:text-sky-400" />
                <span>แสดงปุ่มคัดลอก (Copy)</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                ปิดไว้ได้หากเน้นอ่านจากมือถือแล้วพิมพ์ลงคอม เพื่อเพิ่มพื้นที่แสดงผล
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showCopyButtons}
              aria-label="แสดงปุ่มคัดลอกบนการ์ด"
              onClick={handleCopyButtonsToggle}
              className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                settings.showCopyButtons ? 'bg-emerald-500' : 'bg-stone-400 dark:bg-slate-600'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white shadow transform transition-transform ${
                  settings.showCopyButtons ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* 4. Android Screenshot Protection */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-100">
                <EyeOff size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>ป้องกันการแคปหน้าจอ (Android)</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                บล็อกการจับภาพหน้าจอและซ่อนเนื้อหาในหน้าสลับแอป (FLAG_SECURE)
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.screenshotProtection}
              aria-label="ป้องกันการแคปหน้าจอ"
              onClick={handleScreenshotToggle}
              className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                settings.screenshotProtection ? 'bg-emerald-500' : 'bg-stone-400 dark:bg-slate-600'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white shadow transform transition-transform ${
                  settings.screenshotProtection ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pt-3 pb-safe-modal sm:py-3 border-t border-[#E5DAC6] dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-300 text-xs font-medium rounded-xl transition"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
