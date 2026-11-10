import { Haptics, ImpactStyle } from '@capacitor/haptics';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    let success = false;

    // If native Capacitor clipboard is available
    if (typeof window !== 'undefined' && (window as any).Capacitor?.isPluginAvailable('Clipboard')) {
      const { Clipboard } = await import('@capacitor/clipboard');
      await Clipboard.write({ string: text });
      success = true;
    } else if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      // Standard web clipboard fallback
      await navigator.clipboard.writeText(text);
      success = true;
    } else if (typeof document !== 'undefined') {
      // Legacy fallback using textarea
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      success = document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    if (success) {
      try {
        await Haptics.impact({ style: ImpactStyle.Light });
      } catch {
        // Haptics not supported in plain browser - ignore silently
      }
    }

    return success;
  } catch (err) {
    console.error('Copy to clipboard failed:', err);
    return false;
  }
}
