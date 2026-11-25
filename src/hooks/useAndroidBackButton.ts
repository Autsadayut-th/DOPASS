import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';

/**
 * Listens to Android hardware back button via @capacitor/app.
 * If `onBack` returns `true`, the press is handled (e.g. closing an open modal).
 * If it returns `false`, the app exits cleanly.
 */
export function useAndroidBackButton(onBack: () => boolean) {
  const handlerRef = useRef(onBack);
  handlerRef.current = onBack;

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    let removeListener: (() => Promise<void>) | undefined;

    (async () => {
      try {
        const { App } = await import('@capacitor/app');
        const handle = await App.addListener('backButton', () => {
          const handled = handlerRef.current();
          if (!handled) {
            void App.exitApp();
          }
        });
        if (cancelled) {
          await handle.remove();
        } else {
          removeListener = () => handle.remove();
        }
      } catch (err) {
        console.error('Failed to bind Android back button:', err);
      }
    })();

    return () => {
      cancelled = true;
      if (removeListener) {
        void removeListener();
      }
    };
  }, []);
}
