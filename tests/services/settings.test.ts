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
    expect(settings.clipboardClearSeconds).toBe(0);
    expect(settings.screenshotProtection).toBe(false);
    expect(settings.showCopyButtons).toBe(true);
    expect(settings.pinEnabled).toBe(false);
  });

  it('persists clipboard timer, showCopyButtons, and screenshot protection settings', () => {
    saveSettings({
      clipboardClearSeconds: 30,
      screenshotProtection: true,
      showCopyButtons: false,
    });
    const loaded = getSettings();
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
});
