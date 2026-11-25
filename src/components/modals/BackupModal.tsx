import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Download,
  Upload,
  Copy,
  ClipboardPaste,
  Lock,
  CheckCircle2,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import {
  exportBackupJsonWithPassphrase,
  exportBackupFile,
  importBackupJsonAsync,
} from '../../services/backup';
import { copyToClipboard } from '../../services/clipboard';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRestored: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onDataRestored,
}) => {
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [exportPassphrase, setExportPassphrase] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedJson, setPastedJson] = useState('');
  const [pendingEncryptedJson, setPendingEncryptedJson] = useState<string | null>(null);
  const [importPassphrase, setImportPassphrase] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setStatusMsg(null);
      setExportPassphrase('');
      setShowPasteBox(false);
      setPastedJson('');
      setPendingEncryptedJson(null);
      setImportPassphrase('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setStatusMsg(null);
    setExportPassphrase('');
    setShowPasteBox(false);
    setPastedJson('');
    setPendingEncryptedJson(null);
    setImportPassphrase('');
    onClose();
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const res = await exportBackupFile(exportPassphrase);
      const encLabel = res.encrypted ? ' (เข้ารหัส AES-GCM)' : '';
      setStatusMsg({
        type: 'success',
        text:
          res.method === 'native-share'
            ? `สร้างไฟล์ ${res.filename}${encLabel} และเปิดหน้าต่างแชร์/บันทึกแล้ว`
            : `ส่งออกไฟล์สำรองข้อมูล (${res.filename})${encLabel} สำเร็จเรียบร้อย`,
      });
    } catch (err: any) {
      if (err?.message && /cancel/i.test(err.message)) {
        return;
      }
      setStatusMsg({
        type: 'error',
        text: 'เกิดข้อผิดพลาดในการส่งออกข้อมูล: ' + (err?.message || 'Unknown error'),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyJson = async () => {
    try {
      const json = await exportBackupJsonWithPassphrase(exportPassphrase);
      const ok = await copyToClipboard(json);
      if (ok) {
        const encLabel = exportPassphrase.trim() ? ' (เข้ารหัสแล้ว)' : '';
        setStatusMsg({
          type: 'success',
          text: `คัดลอกข้อมูลสำรอง JSON${encLabel} ลงคลิปบอร์ดแล้ว`,
        });
      } else {
        setStatusMsg({ type: 'error', text: 'ไม่สามารถคัดลอกข้อมูลได้' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการคัดลอกข้อมูล: ' + err.message });
    }
  };

  const runImport = async (content: string, passphrase?: string) => {
    setIsImporting(true);
    try {
      const res = await importBackupJsonAsync(content, passphrase);
      if (res.success) {
        setStatusMsg({ type: 'success', text: `กู้คืนข้อมูลสำเร็จเรียบร้อย (${res.count} รายการ)` });
        setPastedJson('');
        setShowPasteBox(false);
        setPendingEncryptedJson(null);
        setImportPassphrase('');
        onDataRestored();
      } else if (res.needsPassphrase) {
        setPendingEncryptedJson(content);
        setStatusMsg({ type: 'error', text: res.error || 'กรุณากรอกรหัสผ่านเพื่อถอดรหัสไฟล์' });
      } else {
        setPendingEncryptedJson(null);
        setStatusMsg({ type: 'error', text: 'ไม่สามารถกู้คืนได้: ' + res.error });
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handlePasteRestore = () => {
    if (!pastedJson.trim()) {
      setStatusMsg({ type: 'error', text: 'กรุณาวางข้อความ JSON ก่อนกู้คืนข้อมูล' });
      return;
    }
    void runImport(pastedJson, importPassphrase);
  };

  const handleDecryptPending = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEncryptedJson) return;
    void runImport(pendingEncryptedJson, importPassphrase);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      void runImport(content, importPassphrase);
    };
    reader.onerror = () => {
      setStatusMsg({ type: 'error', text: 'ไม่สามารถอ่านไฟล์ได้' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-safe-overlay sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={resetAndClose}
    >
      <div
        className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#E5DAC6] dark:border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DAC6] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <HardDrive className="text-blue-600 dark:text-blue-400" size={18} />
            <h2 className="text-base font-bold text-stone-900 dark:text-slate-100">
              สำรองและกู้คืนข้อมูล
            </h2>
          </div>
          <button
            onClick={resetAndClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-[#EFE7D8] dark:hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
            ข้อมูลทั้งหมดของ DOPAS ถูกเก็บไว้ในเครื่องของคุณ 100% (Offline) สามารถส่งออกไฟล์ JSON แบบปกติ หรือใส่ Passphrase เพื่อเข้ารหัส AES-256-GCM ก่อนส่งออกได้
          </p>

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

          {/* Export Section */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-xs font-semibold text-stone-900 dark:text-slate-100">
                ส่งออกข้อมูลสำรอง (Export)
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                แชร์/บันทึกเป็นไฟล์ .json หรือคัดลอกข้อความ JSON สำรองไว้
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-stone-600 dark:text-slate-300 flex items-center gap-1">
                <Lock size={11} className="text-emerald-600 dark:text-emerald-400" />
                <span>รหัสผ่านเข้ารหัสไฟล์ (ไม่บังคับ — เว้นว่างได้)</span>
              </label>
              <input
                type="password"
                value={exportPassphrase}
                onChange={(e) => setExportPassphrase(e.target.value)}
                placeholder="ใส่ Passphrase หากต้องการเข้ารหัส AES-GCM..."
                className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 active:scale-95 text-white text-xs font-medium rounded-xl transition shadow-md shadow-blue-600/20"
              >
                <Download size={14} />
                <span>{isExporting ? 'กำลังส่งออก...' : 'ส่งออก .json'}</span>
              </button>
              <button
                onClick={handleCopyJson}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#EAE1CF] hover:bg-[#E0D4BD] dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-stone-700 dark:text-slate-200 text-xs font-medium rounded-xl transition border border-[#DFD5C3] dark:border-slate-600/60"
                title="คัดลอก JSON (สำรองสำหรับมือถือ)"
              >
                <Copy size={14} />
                <span>คัดลอก JSON</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="bg-[#F6F0E4] dark:bg-slate-800/80 border border-[#E6DCC9] dark:border-slate-700/60 rounded-xl p-4 space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-xs font-semibold text-stone-900 dark:text-slate-100">
                นำเข้าข้อมูลสำรอง (Import)
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">
                รองรับทั้งไฟล์ JSON ปกติ และไฟล์ที่เข้ารหัสด้วย Passphrase
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
                className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#EAE1CF] hover:bg-[#E0D4BD] dark:bg-slate-700 dark:hover:bg-slate-600 disabled:opacity-60 active:scale-95 text-stone-700 dark:text-slate-200 text-xs font-medium rounded-xl transition border border-[#DFD5C3] dark:border-slate-600/60"
              >
                <Upload size={14} />
                <span>เลือกไฟล์ .json</span>
              </button>
              <button
                onClick={() => setShowPasteBox((prev) => !prev)}
                className={`flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl transition active:scale-95 border ${
                  showPasteBox
                    ? 'bg-blue-600/15 text-blue-700 dark:text-blue-300 border-blue-500/40'
                    : 'bg-[#EAE1CF] hover:bg-[#E0D4BD] dark:bg-slate-700 dark:hover:bg-slate-600 text-stone-700 dark:text-slate-200 border-[#DFD5C3] dark:border-slate-600/60'
                }`}
              >
                <ClipboardPaste size={14} />
                <span>วาง JSON</span>
              </button>
            </div>

            {showPasteBox && (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={4}
                  value={pastedJson}
                  onChange={(e) => setPastedJson(e.target.value)}
                  placeholder='วางข้อความ JSON ที่นี่ เช่น {"version": 1, "entries": [...]}'
                  className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700 rounded-xl text-xs text-stone-800 dark:text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
                <button
                  onClick={handlePasteRestore}
                  disabled={isImporting}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 active:scale-95 text-white text-xs font-medium rounded-xl transition shadow-md shadow-emerald-600/20"
                >
                  กู้คืนจากข้อความ JSON
                </button>
              </div>
            )}

            {pendingEncryptedJson && (
              <form
                onSubmit={handleDecryptPending}
                className="space-y-2 pt-2 border-t border-[#E6DCC9] dark:border-slate-700/60"
              >
                <label className="text-[11px] font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <Lock size={12} />
                  <span>กรอก Passphrase เพื่อถอดรหัสข้อมูลที่นำเข้า</span>
                </label>
                <input
                  type="password"
                  value={importPassphrase}
                  onChange={(e) => setImportPassphrase(e.target.value)}
                  placeholder="กรอก Passphrase..."
                  className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-slate-900 border border-amber-500/50 rounded-xl text-xs text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="submit"
                  disabled={isImporting}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-60 active:scale-95 text-white text-xs font-medium rounded-xl transition"
                >
                  {isImporting ? 'กำลังถอดรหัส...' : 'ถอดรหัสและกู้คืนข้อมูล'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pt-3 pb-safe-modal sm:py-3 border-t border-[#E5DAC6] dark:border-slate-800 flex justify-end">
          <button
            onClick={resetAndClose}
            className="px-5 py-2 bg-[#EFE7D8] hover:bg-[#E5DAC6] dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-300 text-xs font-medium rounded-xl transition"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
