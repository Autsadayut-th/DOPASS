import { hashPin, verifyPin } from './crypto';

const SETTINGS_KEY = 'dopas_settings_v1';

export type ClipboardClearSeconds = 0 | 30 | 60;

export interface AppSettings {
  clipboardClearSeconds: ClipboardClearSeconds;
  screenshotProtection: boolean;
  showCopyButtons: boolean;
  pinEnabled: boolean;
  pinHash?: string;
  pinSalt?: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  clipboardClearSeconds: 0,
  screenshotProtection: false,
  showCopyButtons: true,
  pinEnabled: false,
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };

    const clearSec = parsed.clipboardClearSeconds;
    const validClear: ClipboardClearSeconds = clearSec === 30 || clearSec === 60 ? clearSec : 0;

    return {
      clipboardClearSeconds: validClear,
      screenshotProtection: Boolean(parsed.screenshotProtection),
      showCopyButtons: parsed.showCopyButtons !== false,
      pinEnabled: Boolean(parsed.pinEnabled && parsed.pinHash && parsed.pinSalt),
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : undefined,
      pinSalt: typeof parsed.pinSalt === 'string' ? parsed.pinSalt : undefined,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(patch: Partial<AppSettings>): AppSettings {
  const updated: AppSettings = {
    ...getSettings(),
    ...patch,
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  return updated;
}

export async function enableAppPin(pin: string): Promise<AppSettings> {
  const trimmed = pin.trim();
  if (trimmed.length < 4) {
    throw new Error('รหัส PIN ต้องมีอย่างน้อย 4 ตัวอักษร');
  }
  const { hash, salt } = await hashPin(trimmed);
  return saveSettings({
    pinEnabled: true,
    pinHash: hash,
    pinSalt: salt,
  });
}

export function disableAppPin(): AppSettings {
  return saveSettings({
    pinEnabled: false,
    pinHash: undefined,
    pinSalt: undefined,
  });
}

export async function verifyAppPin(pin: string): Promise<boolean> {
  const settings = getSettings();
  if (!settings.pinEnabled || !settings.pinSalt || !settings.pinHash) {
    return true;
  }
  return verifyPin(pin.trim(), settings.pinSalt, settings.pinHash);
}
