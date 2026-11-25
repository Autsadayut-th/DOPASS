import { describe, it, expect, beforeEach } from 'vitest';
import {
  getSettings,
  saveSettings,
  enableAppPin,
  disableAppPin,
  verifyAppPin,
} from '../../src/services/settings';

describe('Settings Service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns opt-in zero-friction defaults initially', () => {
    const settings = getSettings();
    expect(settings.theme).toBe('paper');
    expect(settings.clipboardClearSeconds).toBe(0);
    expect(settings.screenshotProtection).toBe(false);
    expect(settings.showCopyButtons).toBe(true);
    expect(settings.pinEnabled).toBe(false);
  });

  it('persists theme, clipboard timer, showCopyButtons, and screenshot protection settings', () => {
    saveSettings({
      theme: 'dark',
      clipboardClearSeconds: 30,
      screenshotProtection: true,
      showCopyButtons: false,
    });
    const loaded = getSettings();
    expect(loaded.theme).toBe('dark');
    expect(loaded.clipboardClearSeconds).toBe(30);
    expect(loaded.screenshotProtection).toBe(true);
    expect(loaded.showCopyButtons).toBe(false);
  });

  it('enables, verifies, and disables app PIN securely', async () => {
    await enableAppPin('2580');
    const enabled = getSettings();
    expect(enabled.pinEnabled).toBe(true);
    expect(enabled.pinHash).toBeDefined();
    expect(enabled.pinHash).not.toBe('2580');

    expect(await verifyAppPin('2580')).toBe(true);
    expect(await verifyAppPin('0000')).toBe(false);

    disableAppPin();
    expect(getSettings().pinEnabled).toBe(false);
  });

  it('rejects PIN shorter than 4 or longer than 12 characters', async () => {
    await expect(enableAppPin('123')).rejects.toThrow(/4–12/);
    await expect(enableAppPin('1234567890123')).rejects.toThrow(/4–12/);
  });
});
