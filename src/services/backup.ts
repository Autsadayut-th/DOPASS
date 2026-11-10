import { getEntries } from './storage';
import { DopasEntry } from '../types/entry';

const STORAGE_KEY = 'dopas_entries_v1';

export interface BackupData {
  version: number;
  exportedAt: number;
  entries: DopasEntry[];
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
      }
      importedCount++;
    }

    const mergedList = Array.from(map.values());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));

    return { success: true, count: importedCount };
  } catch (err: any) {
    return { success: false, count: 0, error: err?.message || 'Failed to parse JSON file' };
  }
}
