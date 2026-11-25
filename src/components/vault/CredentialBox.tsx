import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, ExternalLink } from 'lucide-react';
import { copyToClipboard } from '../../services/clipboard';
import { getSettings } from '../../services/settings';

interface CredentialBoxProps {
  username: string;
  password: string;
  url?: string;
}

export const CredentialBox: React.FC<CredentialBoxProps> = ({ username, password, url }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedUser, setCopiedUser] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const handleCopyUser = async () => {
    if (!username) return;
    const ok = await copyToClipboard(username);
    if (ok) {
      setCopiedUser(true);
      setTimeout(() => setCopiedUser(false), 1500);
    }
  };

  const handleCopyPass = async () => {
    if (!password) return;
    const { clipboardClearSeconds } = getSettings();
    const ok = await copyToClipboard(password, { autoClearSeconds: clipboardClearSeconds });
    if (ok) {
      setCopiedPass(true);
      setTimeout(() => setCopiedPass(false), 1500);
    }
  };

  const isSafeUrl = url && /^(https?:\/\/|ssh:\/\/)/i.test(url.trim());

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 my-2 space-y-2 text-sm text-slate-200">
      {/* URL Link if available and safe */}
      {url && (
        <div className="flex items-center justify-between pb-1 border-b border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Link:</span>
          {isSafeUrl ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 truncate max-w-[220px]"
            >
              <span className="truncate">{url}</span>
              <ExternalLink size={12} className="flex-shrink-0" />
            </a>
          ) : (
            <span className="text-xs text-slate-400 truncate max-w-[220px]">{url}</span>
          )}
        </div>
      )}

      {/* Username Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          <span className="text-xs text-slate-400 font-medium w-12 flex-shrink-0">User:</span>
          <span className="font-mono text-slate-100 truncate select-all">{username || '-'}</span>
        </div>
        {username && (
          <button
            onClick={handleCopyUser}
            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs text-slate-300 rounded-lg transition"
            aria-label="Copy Username"
            title="Copy Username"
          >
            {copiedUser ? (
              <>
                <Check size={13} className="text-emerald-400" />
                <span className="text-emerald-400 text-[11px] font-medium">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span className="text-[11px]">Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Password Row */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          <span className="text-xs text-slate-400 font-medium w-12 flex-shrink-0">Pass:</span>
          <span
            className={`font-mono text-amber-300 select-all ${
              showPassword ? 'break-all text-xs' : 'truncate'
            }`}
          >
            {!password ? '-' : showPassword ? password : '••••••••••••'}
          </span>
        </div>
        {password && (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="p-1.5 text-slate-400 hover:text-slate-200 active:scale-95 rounded-lg hover:bg-slate-800 transition"
              aria-label="Toggle password visibility"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <button
              onClick={handleCopyPass}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 active:scale-95 text-xs rounded-lg transition"
              aria-label="Copy Password"
              title="Copy Password"
            >
              {copiedPass ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400 text-[11px] font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span className="text-[11px] font-medium">Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
