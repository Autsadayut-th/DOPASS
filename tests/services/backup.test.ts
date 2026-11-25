import { describe, it, expect, beforeEach } from 'vitest';
import {
  exportBackupJson,
  exportBackupJsonWithPassphrase,
  importBackupJson,
  importBackupJsonAsync,
  isEncryptedBackupJson,
} from '../../src/services/backup';
import { getEntries, saveEntry } from '../../src/services/storage';

describe('Backup Service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exports entries as valid JSON with version and timestamp', () => {
    saveEntry({
      title: 'VPN Office',
      category: 'Work',
      username: 'admin',
      password: 'p1',
      notes: 'note1',
      isPinned: true,
    });

    const jsonStr = exportBackupJson();
    expect(jsonStr).toBeTypeOf('string');

    const parsed = JSON.parse(jsonStr);
    expect(parsed.version).toBe(1);
    expect(parsed.exportedAt).toBeDefined();
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.entries[0].title).toBe('VPN Office');
  });

  it('imports valid JSON and restores entries', () => {
    const backupData = {
      version: 1,
      exportedAt: Date.now(),
      entries: [
        {
          id: 'import-1',
          title: 'Imported System',
          category: 'Finance',
          username: 'accountant',
          password: 'securePassword99',
          notes: 'some notes',
          isPinned: false,
          createdAt: 1000,
          updatedAt: 1000,
        },
      ],
    };

    const res = importBackupJson(JSON.stringify(backupData));
    expect(res.success).toBe(true);
    expect(res.count).toBe(1);

    const stored = getEntries();
    expect(stored.find((e) => e.id === 'import-1')).toBeDefined();
  });

  it('preserves newer local entry when older backup entry with duplicate ID is imported', () => {
    // Save local entry with newer updatedAt
    saveEntry({
      id: 'dup-id',
      title: 'Newer Local Title',
      category: 'Work',
      username: 'user',
      password: 'newPassword',
      notes: 'latest notes',
      isPinned: false,
    });
    // Manually ensure updatedAt is high
    const localEntry = getEntries().find((e) => e.id === 'dup-id');
    expect(localEntry).toBeDefined();

    // Stale backup with older updatedAt
    const staleBackup = {
      version: 1,
      exportedAt: 500,
      entries: [
        {
          id: 'dup-id',
          title: 'Old Stale Title',
          category: 'Work',
          username: 'user',
          password: 'oldPassword',
          notes: 'stale notes',
          isPinned: false,
          createdAt: 100,
          updatedAt: 100, // much older than local
        },
      ],
    };

    const res = importBackupJson(JSON.stringify(staleBackup));
    expect(res.success).toBe(true);
    expect(res.count).toBe(0);
    const afterImport = getEntries().find((e) => e.id === 'dup-id');
    expect(afterImport?.title).toBe('Newer Local Title');
    expect(afterImport?.password).toBe('newPassword');
  });

  it('rejects malformed or corrupted JSON without crashing', () => {
    const res = importBackupJson('{ corrupted json here ...');
    expect(res.success).toBe(false);
    expect(res.error).toBeDefined();
  });

  it('rejects JSON missing entries array', () => {
    const res = importBackupJson(JSON.stringify({ version: 1, someOtherKey: 123 }));
    expect(res.success).toBe(false);
    expect(res.error).toContain('Invalid backup format');
  });

  it('exports and imports encrypted JSON backup with passphrase', async () => {
    saveEntry({
      title: 'Encrypted Entry',
      category: 'Finance',
      username: 'boss',
      password: 'TopSecretPassword!',
      notes: 'classified SOP',
      isPinned: true,
    });

    const encryptedJson = await exportBackupJsonWithPassphrase('vault-pass-99');
    expect(isEncryptedBackupJson(encryptedJson)).toBe(true);
    expect(encryptedJson).not.toContain('TopSecretPassword!');

    localStorage.clear();

    // Missing passphrase should ask for it
    const missing = await importBackupJsonAsync(encryptedJson);
    expect(missing.success).toBe(false);
    expect(missing.needsPassphrase).toBe(true);

    // Wrong passphrase should fail cleanly
    const wrong = await importBackupJsonAsync(encryptedJson, 'wrong-pass');
    expect(wrong.success).toBe(false);
    expect(wrong.needsPassphrase).toBe(true);

    // Correct passphrase should restore entry
    const ok = await importBackupJsonAsync(encryptedJson, 'vault-pass-99');
    expect(ok.success).toBe(true);
    expect(ok.count).toBe(1);
    expect(getEntries()[0].password).toBe('TopSecretPassword!');
  });
});
