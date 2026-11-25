import React, { useState } from 'react';
import { Lock, AlertCircle } from 'lucide-react';
import { verifyAppPin } from '../../services/settings';

interface PinLockScreenProps {
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('กรุณากรอกรหัส PIN');
      return;
    }

    setChecking(true);
    setError('');
    try {
      const ok = await verifyAppPin(pin);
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
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-6 pt-safe pb-safe">
      <div className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <img
            src="/icon-512.png"
            alt="DOPAS Logo"
            className="w-16 h-16 rounded-2xl shadow-lg shadow-blue-500/25 border border-slate-700/60 object-cover"
          />
          <h1 className="text-lg font-extrabold tracking-tight text-white">DOPAS ถูกล็อกอยู่</h1>
          <p className="text-xs text-slate-400">กรอกรหัส PIN เพื่อเปิดดูข้อมูล Vault และ SOP</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError('');
            }}
            placeholder="กรอกรหัส PIN"
            aria-label="กรอกรหัส PIN"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-center text-lg tracking-[0.35em] font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && (
            <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={checking}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/25 transition"
          >
            <Lock size={15} />
            <span>{checking ? 'กำลังตรวจสอบ...' : 'ปลดล็อก'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
