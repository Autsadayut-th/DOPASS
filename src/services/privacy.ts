import { Capacitor, registerPlugin } from '@capacitor/core';

interface PrivacyScreenPlugin {
  setEnabled(options: { enabled: boolean }): Promise<void>;
}

const PrivacyScreen = registerPlugin<PrivacyScreenPlugin>('PrivacyScreen');

export async function applyScreenshotProtection(enabled: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await PrivacyScreen.setEnabled({ enabled });
  } catch (err) {
    console.error('Failed to update screenshot protection:', err);
  }
}
