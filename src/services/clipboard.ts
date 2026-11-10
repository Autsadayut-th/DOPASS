export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    // If native Capacitor clipboard is available
    if (typeof window !== 'undefined' && (window as any).Capacitor?.isPluginAvailable('Clipboard')) {
      const { Clipboard } = await import('@capacitor/clipboard');
      await Clipboard.write({ string: text });
      return true;
    }

    // Standard web clipboard fallback
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Legacy fallback using textarea
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      return success;
    }

    return false;
  } catch (err) {
    console.error('Copy to clipboard failed:', err);
    return false;
  }
}

