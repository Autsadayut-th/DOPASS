import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { copyToClipboard, cancelClipboardAutoClear } from '../../src/services/clipboard';

describe('Clipboard Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    cancelClipboardAutoClear();
  });

  afterEach(() => {
    cancelClipboardAutoClear();
    vi.useRealTimers();
  });

  it('successfully copies text using navigator.clipboard', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    const success = await copyToClipboard('mySecret123');
    expect(success).toBe(true);
    expect(writeTextMock).toHaveBeenCalledWith('mySecret123');
  });

  it('auto-clears clipboard after configured delay', async () => {
    vi.useFakeTimers();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    const success = await copyToClipboard('tempPass', { autoClearSeconds: 30 });
    expect(success).toBe(true);
    expect(writeTextMock).toHaveBeenCalledWith('tempPass');

    await vi.advanceTimersByTimeAsync(30_000);
    expect(writeTextMock).toHaveBeenLastCalledWith('');
  });

  it('handles clipboard failure gracefully', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied')),
      },
    });

    const success = await copyToClipboard('failText');
    expect(success).toBe(false);
  });
});

