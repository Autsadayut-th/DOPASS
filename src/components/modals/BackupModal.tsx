import React, { useState, useRef } from 'react';
import { X, Download, Upload, Copy, CheckCircle2, AlertCircle, HardDrive } from 'lucide-react';
import { exportBackupJson, importBackupJson } from '../../services/backup';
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const json = exportBackupJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `dopas-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMsg({ type: 'success', text: 'ส่งออกไฟล์สำรองข้อมูล (JSON) สำเร็จเรียบร้อย' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการส่งออกข้อมูล: ' + err.message });
    }
  };

  const handleCopyJson = async () => {
    try {
      const json = exportBackupJson();
      const ok = await copyToClipboard(json);
      if (ok) {
        setStatusMsg({ type: 'success', text: 'คัดลอกข้อมูลสำรอง (JSON) ลงคลิปบอร์ดแล้ว' });
      } else {
        setStatusMsg({ type: 'error', text: 'ไม่สามารถคัดลอกข้อมูลได้' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการคัดลอกข้อมูล: ' + err.message });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importBackupJson(content);
      if (res.success) {
        setStatusMsg({ type: 'success', text: `กู้คืนข้อมูลสำเร็จเรียบร้อย (${res.count} รายการ)` });
        onDataRestored();
      } else {
        setStatusMsg({ type: 'error', text: 'ไม่สามารถกู้คืนได้: ' + res.error });
      }
    };
    reader.onerror = () => {
      setStatusMsg({ type: 'error', text: 'ไม่สามารถอ่านไฟล์ได้' });
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-2xl w-full max-w-md flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <HardDrive className="text-blue-400" size={18} />
            <h2 className="text-base font-bold text-slate-100">สำรองและกู้คืนข้อมูล</h2>
          </div>
          <button
            onClick={() => {
              setStatusMsg(null);
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            ข้อมูลทั้งหมดของ DOPAS ถูกเก็บไว้ในเครื่องของคุณ 100% (Offline) คุณสามารถดาวน์โหลดไฟล์ JSON สำรองเก็บไว้ หรือนำเข้าไฟล์เพื่อย้ายเครื่องได้ตลอดเวลา
          </p>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
              }`}
            >
              {statusMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Export Button */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4 space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-xs font-semibold text-slate-100">ส่งออกข้อมูลสำรอง (Export)</h3>
              <p className="text-[11px] text-slate-400">บันทึกเป็นไฟล์ .json หรือคัดลอกข้อความ JSON สำรองไว้</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-medium rounded-xl transition shadow-md shadow-blue-600/20"
              >
                <Download size={14} />
                <span>ดาวน์โหลด .json</span>
              </button>
              <button
                onClick={handleCopyJson}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-700 hover:bg-slate-600 active:scale-95 text-slate-200 text-xs font-medium rounded-xl transition border border-slate-600/60"
                title="คัดลอก JSON (สำรองสำหรับมือถือ)"
              >
                <Copy size={14} />
                <span>คัดลอก JSON</span>
              </button>
            </div>
          </div>

          {/* Import Button */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-xs font-semibold text-slate-100">นำเข้าไฟล์สำรอง (Import)</h3>
              <p className="text-[11px] text-slate-400">เลือกไฟล์ .json เพื่อกู้คืนข้อมูล</p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-700 hover:bg-slate-600 active:scale-95 text-slate-200 text-xs font-medium rounded-xl transition border border-slate-600/60"
            >
              <Upload size={14} />
              <span>เลือกไฟล์</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => {
              setStatusMsg(null);
              onClose();
            }}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};

