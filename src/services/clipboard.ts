import { Haptics, ImpactStyle } from '@capacitor/haptics';

export interface CopyOptions {
  autoClearSeconds?: number;
}

let clearTimerId: ReturnType<typeof setTimeout> | null = null;

export function cancelClipboardAutoClear(): void {
  if (clearTimerId !== null) {
    clearTimeout(clearTimerId);
    clearTimerId = null;
  }
}

async function writeRawClipboard(text: string): Promise<boolean> {
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isPluginAvailable('Clipboard')) {
    const { Clipboard } = await import('@capacitor/clipboard');
    await Clipboard.write({ string: text });
    return true;
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  }

  return false;
}

export async function copyToClipboard(text: string, options?: CopyOptions): Promise<boolean> {
  try {
    const success = await writeRawClipboard(text);

    if (success) {
      try {
        await Haptics.impact({ style: ImpactStyle.Light });
      } catch {
        // Haptics not supported in plain browser - ignore silently
      }

      cancelClipboardAutoClear();
      const delaySec = options?.autoClearSeconds ?? 0;
      if (delaySec > 0 && text.length > 0) {
        clearTimerId = setTimeout(() => {
          clearTimerId = null;
          void writeRawClipboard('').catch(() => {
            // Best-effort clear when app may be backgrounded
          });
        }, delaySec * 1000);
      }
    }

    return success;
  } catch (err) {
    console.error('Copy to clipboard failed:', err);
    return false;
  }
}
