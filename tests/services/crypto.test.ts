import { describe, it, expect } from 'vitest';
import {
  encryptText,
  decryptText,
  isEncryptedPayload,
  hashPin,
  verifyPin,
} from '../../src/services/crypto';

describe('Crypto Service', () => {
  it('encrypts and decrypts text with AES-GCM round-trip', async () => {
    const plaintext = '{"secret":"รหัสผ่านลับ-1234"}';
    const payload = await encryptText(plaintext, 'myStrongPassphrase!');

    expect(isEncryptedPayload(payload)).toBe(true);
    expect(payload.ciphertext).not.toContain('รหัสผ่านลับ');

    const decrypted = await decryptText(payload, 'myStrongPassphrase!');
    expect(decrypted).toBe(plaintext);
  });

  it('rejects decryption when passphrase is wrong', async () => {
    const payload = await encryptText('hello vault', 'correct-pass');
    await expect(decryptText(payload, 'wrong-pass')).rejects.toThrow();
  });

  it('hashes and verifies PIN with per-user salt', async () => {
    const { hash, salt } = await hashPin('1234');
    expect(hash).toBeTruthy();
    expect(salt).toBeTruthy();
    expect(hash).not.toBe('1234');

    expect(await verifyPin('1234', salt, hash)).toBe(true);
    expect(await verifyPin('9999', salt, hash)).toBe(false);
  });

  it('rejects out-of-bounds PBKDF2 iterations during decryption', async () => {
    const payload = await encryptText('hello', 'pass');
    await expect(
      decryptText({ ...payload, iterations: 99_999_999 }, 'pass')
    ).rejects.toThrow(/Invalid PBKDF2 iterations/i);
    await expect(
      decryptText({ ...payload, iterations: 100 }, 'pass')
    ).rejects.toThrow(/Invalid PBKDF2 iterations/i);
  });
});
