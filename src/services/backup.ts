import { Capacitor } from '@capacitor/core';
import { getEntries } from './storage';
import { DopasEntry } from '../types/entry';
import { encryptText, decryptText, isEncryptedPayload } from './crypto';

const STORAGE_KEY = 'dopas_entries_v1';

export interface BackupData {
  version: number;
  exportedAt: number;
  entries: DopasEntry[];
}

export interface ExportBackupResult {
  method: 'native-share' | 'web-download';
  filename: string;
  encrypted: boolean;
}

export interface ImportBackupResult {
  success: boolean;
  count: number;
  needsPassphrase?: boolean;
  error?: string;
}

export function exportBackupJson(): string {
  const entries = getEntries();
  const backup: BackupData = {
    version: 1,
    exportedAt: Date.now(),
    entries,
  };
  return JSON.stringify(backup, null, 2);
}

export async function exportBackupJsonWithPassphrase(passphrase?: string): Promise<string> {
  const plain = exportBackupJson();
  const trimmed = passphrase?.trim();
  if (!trimmed) {
    return plain;
  }
  const encryptedPayload = await encryptText(plain, trimmed);
  return JSON.stringify(encryptedPayload, null, 2);
}

export async function exportBackupFile(passphrase?: string): Promise<ExportBackupResult> {
  const trimmed = passphrase?.trim();
  const json = await exportBackupJsonWithPassphrase(trimmed);
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = trimmed
    ? `dopas-backup-${dateStr}.enc.json`
    : `dopas-backup-${dateStr}.json`;

  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');

    const written = await Filesystem.writeFile({
      path: filename,
      data: json,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });

    await Share.share({
      title: 'DOPAS Backup',
      text: `ไฟล์สำรองข้อมูล DOPAS (${dateStr})`,
      files: [written.uri],
      dialogTitle: 'บันทึกหรือแชร์ไฟล์สำรองข้อมูล DOPAS',
    });

    return { method: 'native-share', filename, encrypted: Boolean(trimmed) };
  }

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return { method: 'web-download', filename, encrypted: Boolean(trimmed) };
}

export function isEncryptedBackupJson(jsonString: string): boolean {
  try {
    return isEncryptedPayload(JSON.parse(jsonString));
  } catch {
    return false;
  }
}

export async function importBackupJsonAsync(
  jsonString: string,
  passphrase?: string
): Promise<ImportBackupResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err: any) {
    return { success: false, count: 0, error: err?.message || 'Failed to parse JSON file' };
  }

  if (isEncryptedPayload(parsed)) {
    const trimmed = passphrase?.trim();
    if (!trimmed) {
      return {
        success: false,
        count: 0,
        needsPassphrase: true,
        error: 'ไฟล์สำรองนี้ถูกเข้ารหัส กรุณากรอกรหัสผ่าน (Passphrase) เพื่อถอดรหัส',
      };
    }

    try {
      const decryptedJson = await decryptText(parsed, trimmed);
      return importBackupJson(decryptedJson);
    } catch {
      return {
        success: false,
        count: 0,
        needsPassphrase: true,
        error: 'รหัสผ่านไม่ถูกต้อง หรือไฟล์สำรองข้อมูลเสียหาย',
      };
    }
  }

  return importBackupJson(jsonString);
}

export function importBackupJson(jsonString: string): {
  success: boolean;
  count: number;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, count: 0, error: 'Invalid JSON structure' };
    }

    const entries = parsed.entries;
    if (!Array.isArray(entries)) {
      return { success: false, count: 0, error: 'Invalid backup format: missing entries list' };
    }

    // Retrieve existing entries
    const existing = getEntries();
    const map = new Map<string, DopasEntry>();

    // Put existing in map
    for (const e of existing) {
      if (e.id) map.set(e.id, e);
    }

    let importedCount = 0;
    for (const item of entries) {
      if (!item || !item.title) continue;

      const id = item.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'imp_' + Math.random().toString(36).substring(2));
      const entry: DopasEntry = {
        id,
        title: String(item.title || ''),
        category: String(item.category || 'General'),
        url: item.url ? String(item.url) : undefined,
        username: String(item.username || ''),
        password: String(item.password || ''),
        notes: String(item.notes || ''),
        isPinned: Boolean(item.isPinned),
        createdAt: Number(item.createdAt) || Date.now(),
        updatedAt: Number(item.updatedAt) || Date.now(),
      };

      const existingEntry = map.get(id);
      // Only upsert if entry is new or has newer/equal updatedAt timestamp
      if (!existingEntry || entry.updatedAt >= existingEntry.updatedAt) {
        map.set(id, entry);
        importedCount++;
      }
    }

    const mergedList = Array.from(map.values());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));

    return { success: true, count: importedCount };
  } catch (err: any) {
    return { success: false, count: 0, error: err?.message || 'Failed to parse JSON file' };
  }
}
