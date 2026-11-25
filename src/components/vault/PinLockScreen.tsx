import React, { useState, useEffect, useCallback } from 'react';
import { Lock, AlertCircle, Delete, Keyboard } from 'lucide-react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { verifyAppPin } from '../../services/settings';

interface PinLockScreenProps {
  onUnlock: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [useTextKeyboard, setUseTextKeyboard] = useState(false);

  const tapHaptic = () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {
      // Ignore on plain browser
    });
  };

  const attemptUnlock = useCallback(
    async (value: string) => {
      if (!value.trim()) {
        setError('กรุณากรอกรหัส PIN');
        return;
      }

      setChecking(true);
      setError('');
      try {
        const ok = await verifyAppPin(value);
        if (ok) {
          setPin('');
          onUnlock();
        } else {
          setError('รหัส PIN ไม่ถูกต้อง');
          setPin('');
        }
      } finally {
        setChecking(false);
      }
    },
    [onUnlock]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (checking) return;
      tapHaptic();
      setError('');
      setPin((prev) => (prev.length < 12 ? prev + digit : prev));
    },
    [checking]
  );

  const handleBackspace = useCallback(() => {
    if (checking) return;
    tapHaptic();
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, [checking]);

  const handleClear = useCallback(() => {
    if (checking) return;
    tapHaptic();
    setError('');
    setPin('');
  }, [checking]);

  // Support desktop keyboard input while in numeric keypad mode
  useEffect(() => {
    if (useTextKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && pin.length >= 4) {
        void attemptUnlock(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [useTextKeyboard, handleDigit, handleBackspace, attemptUnlock, pin]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void attemptUnlock(pin);
  };

  const dotCount = Math.max(4, Math.min(8, pin.length));

  return (
    <div className="min-h-screen notebook-bg text-stone-800 dark:text-slate-100 flex flex-col items-center justify-center px-6 pt-safe pb-safe">
      <div className="w-full max-w-xs bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <img
            src="/icon-512.png"
            alt="DOPAS Logo"
            className="w-14 h-14 rounded-2xl shadow-lg shadow-blue-500/20 border border-[#E5DAC6] dark:border-slate-700/60 object-cover"
          />
          <h1 className="text-lg font-extrabold tracking-tight text-stone-900 dark:text-white">
            สมุดจด DOPAS ถูกล็อกอยู่
          </h1>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            กรอกรหัส PIN เพื่อเปิดดูข้อมูล Vault และ SOP
          </p>
        </div>

        {useTextKeyboard ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="password"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="กรอกรหัส PIN"
              aria-label="กรอกรหัส PIN"
              className="w-full px-4 py-3 bg-[#F6F0E4] dark:bg-slate-800 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-center text-lg tracking-[0.3em] font-mono text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={checking || pin.trim().length === 0}
              className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/25 transition"
            >
              <Lock size={15} />
              <span>{checking ? 'กำลังตรวจสอบ...' : 'ปลดล็อก'}</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* PIN Dots Display */}
            <div
              data-testid="pin-dots"
              className="flex items-center justify-center gap-3 py-2 min-h-[28px]"
              aria-label={`กรอกรหัสแล้ว ${pin.length} หลัก`}
            >
              {Array.from({ length: dotCount }).map((_, idx) => {
                const filled = idx < pin.length;
                return (
                  <span
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                      filled
                        ? 'bg-blue-600 border-blue-600 scale-110'
                        : 'bg-transparent border-[#D5C6AA] dark:border-slate-600'
                    }`}
                  />
                );
              })}
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 3x4 Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5">
              {KEYPAD_ROWS.flat().map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="min-h-[52px] py-3 rounded-2xl bg-[#F6F0E4] hover:bg-[#EAE1CF] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#E5DAC6] dark:border-slate-700/80 text-lg font-bold font-mono text-stone-800 dark:text-slate-100 active:scale-95 transition select-none"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="py-3 rounded-2xl bg-[#EFE7D8]/70 hover:bg-[#E5DAC6] dark:bg-slate-800/60 dark:hover:bg-slate-700 text-xs font-medium text-stone-500 dark:text-slate-400 active:scale-95 transition"
              >
                ล้าง
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="py-3 rounded-2xl bg-[#F6F0E4] hover:bg-[#EAE1CF] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#E5DAC6] dark:border-slate-700/80 text-lg font-bold font-mono text-stone-800 dark:text-slate-100 active:scale-95 transition select-none"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="ลบตัวเลข"
                className="py-3 rounded-2xl bg-[#EFE7D8]/70 hover:bg-[#E5DAC6] dark:bg-slate-800/60 dark:hover:bg-slate-700 flex items-center justify-center text-stone-600 dark:text-slate-300 active:scale-95 transition"
              >
                <Delete size={18} />
              </button>
            </div>

            <button
              type="button"
              disabled={checking || pin.length < 4}
              onClick={() => void attemptUnlock(pin)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/25 transition"
            >
              <Lock size={15} />
              <span>{checking ? 'กำลังตรวจสอบ...' : 'ปลดล็อก'}</span>
            </button>
          </div>
        )}

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setUseTextKeyboard((v) => !v);
              setError('');
            }}
            className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 transition"
          >
            <Keyboard size={12} />
            <span>{useTextKeyboard ? 'กลับไปใช้แป้นตัวเลข 0–9' : 'ใช้คีย์บอร์ดปกติ (รหัสตัวอักษร)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
