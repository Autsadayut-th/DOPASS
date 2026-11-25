import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { AppTheme } from './settings';

export async function applyAppTheme(theme: AppTheme): Promise<void> {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0d121f' : '#F7F2E7');
    }
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await SystemBars.setStyle({
        style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
      });
    } catch {
      // Ignore if SystemBars plugin unavailable
    }
  }
}
