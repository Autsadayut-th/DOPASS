import { describe, it, expect, vi, beforeEach } from 'vitest';
import { copyToClipboard } from '../../src/services/clipboard';

describe('Clipboard Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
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

