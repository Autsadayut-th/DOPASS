import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, ExternalLink, Maximize2 } from 'lucide-react';
import { copyToClipboard } from '../../services/clipboard';
import { getSettings } from '../../services/settings';
import { renderColorizedPassword } from '../modals/ReadablePasswordModal';
import { highlightMatch } from '../../utils/highlightText';

interface CredentialBoxProps {
  username: string;
  password: string;
  url?: string;
  highlightQuery?: string;
  showCopyButtons?: boolean;
  onCopied?: (label: string) => void;
  onExpandPassword?: () => void;
}

const IPV4_OR_HOST_RE = /^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/;

function resolveSafeHref(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|ssh:\/\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (IPV4_OR_HOST_RE.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return null;
}

export const CredentialBox: React.FC<CredentialBoxProps> = ({
  username,
  password,
  url,
  highlightQuery,
  showCopyButtons,
  onCopied,
  onExpandPassword,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUser, setCopiedUser] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const cleanUrl = url?.trim() || '';
  const cleanUser = username?.trim() || '';
  const cleanPass = password?.trim() || '';

  // Hide empty credential box completely for SOP-only entries
  if (!cleanUrl && !cleanUser && !cleanPass) {
    return null;
  }

  const canCopy = showCopyButtons ?? getSettings().showCopyButtons;
  const safeHref = resolveSafeHref(cleanUrl);

  const handleCopyLink = async () => {
    if (!cleanUrl) return;
    const ok = await copyToClipboard(cleanUrl);
    if (ok) {
      setCopiedLink(true);
      onCopied?.('ลิงก์ / IP');
      setTimeout(() => setCopiedLink(false), 1500);
    }
  };

  const handleCopyUser = async () => {
    if (!cleanUser) return;
    const ok = await copyToClipboard(cleanUser);
    if (ok) {
      setCopiedUser(true);
      onCopied?.('Username');
      setTimeout(() => setCopiedUser(false), 1500);
    }
  };

  const handleCopyPass = async () => {
    if (!cleanPass) return;
    const { clipboardClearSeconds } = getSettings();
    const ok = await copyToClipboard(cleanPass, { autoClearSeconds: clipboardClearSeconds });
    if (ok) {
      setCopiedPass(true);
      onCopied?.(
        clipboardClearSeconds > 0
          ? `รหัสผ่าน (ล้างใน ${clipboardClearSeconds} วิ)`
          : 'รหัสผ่าน'
      );
      setTimeout(() => setCopiedPass(false), 1500);
    }
  };

  const hasUserBeforePass = Boolean(cleanUrl || cleanUser);

  return (
    <div className="bg-[#F6F0E4] dark:bg-slate-950/70 border border-[#E6DCC9] dark:border-slate-800 rounded-xl p-3 my-2 space-y-2 text-sm text-stone-800 dark:text-slate-200">
      {/* URL / IP Row */}
      {cleanUrl && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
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
                <span className="truncate">{highlightMatch(cleanUrl, highlightQuery)}</span>
                <ExternalLink size={12} className="flex-shrink-0" />
              </a>
            ) : (
              <span className="text-xs font-mono text-stone-700 dark:text-slate-300 truncate select-all">
                {highlightMatch(cleanUrl, highlightQuery)}
              </span>
            )}
          </div>
          {canCopy && (
            <button
              onClick={handleCopyLink}
              className="flex-shrink-0 p-1.5 bg-[#EAE1CF] hover:bg-[#E0D4BD] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-slate-300 rounded-lg transition"
              aria-label="Copy Link"
              title="คัดลอกลิงก์ / IP"
            >
              {copiedLink ? <Check size={14} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
            </button>
          )}
        </div>
      )}

      {/* Username Row */}
      {cleanUser && (
        <div
          className={`flex items-center justify-between gap-2 ${
            cleanUrl ? 'pt-2 border-t border-[#E6DCC9] dark:border-slate-800/70' : ''
          }`}
        >
          <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
            <span className="text-xs text-stone-500 dark:text-slate-400 font-medium w-10 flex-shrink-0">
              User:
            </span>
            <span className="font-mono text-stone-900 dark:text-slate-100 truncate select-all">
              {highlightMatch(cleanUser, highlightQuery)}
            </span>
          </div>
          {canCopy && (
            <button
              onClick={handleCopyUser}
              className="flex-shrink-0 p-1.5 bg-[#EAE1CF] hover:bg-[#E0D4BD] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-slate-300 rounded-lg transition"
              aria-label="Copy Username"
              title="คัดลอก Username"
            >
              {copiedUser ? <Check size={14} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
            </button>
          )}
        </div>
      )}

      {/* Password Row */}
      {cleanPass && (
        <div
          className={`flex items-center justify-between gap-2 ${
            hasUserBeforePass ? 'pt-2 border-t border-[#E6DCC9] dark:border-slate-800/70' : ''
          }`}
        >
          <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
            <span className="text-xs text-stone-500 dark:text-slate-400 font-medium w-10 flex-shrink-0">
              Pass:
            </span>
            <span
              className={`font-mono select-all ${
                showPassword
                  ? 'break-all text-[13px] tracking-wide'
                  : 'truncate text-amber-700 dark:text-amber-300'
              }`}
            >
              {showPassword ? renderColorizedPassword(cleanPass) : '••••••••••••'}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="p-1.5 text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200 active:scale-95 rounded-lg hover:bg-[#EAE1CF] dark:hover:bg-slate-800 transition"
              aria-label="Toggle password visibility"
              title={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            {onExpandPassword && (
              <button
                onClick={onExpandPassword}
                className="p-1.5 text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300 hover:bg-blue-500/10 dark:hover:bg-sky-500/15 active:scale-95 rounded-lg transition"
                aria-label="ขยายดูรหัสผ่านขนาดใหญ่"
                title="ขยายดูตัวใหญ่แยกสี (สำหรับอ่านพิมพ์ลงคอม)"
              >
                <Maximize2 size={14} />
              </button>
            )}
            {canCopy && (
              <button
                onClick={handleCopyPass}
                className="p-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 active:scale-95 rounded-lg transition"
                aria-label="Copy Password"
                title="คัดลอกรหัสผ่าน"
              >
                {copiedPass ? <Check size={14} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
