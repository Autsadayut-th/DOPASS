import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SopViewerModal } from '../../src/components/modals/SopViewerModal';
import { DopasEntry } from '../../src/types/entry';

const sampleEntry: DopasEntry = {
  id: 'sop-1',
  title: 'Production DB',
  category: 'Server',
  username: 'admin-secret',
  password: 'DO-NOT-SHARE-PASSWORD',
  notes: '# ขั้นตอน\n- [ ] ตรวจดิสก์\n```bash\ndf -h\n```',
  isPinned: true,
  createdAt: 1000,
  updatedAt: 2000,
};

describe('SopViewerModal Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders code blocks with per-block copy and interactive checklist', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: writeTextMock } });

    const onUpdateNotes = vi.fn();
    render(
      <SopViewerModal
        isOpen={true}
        entry={sampleEntry}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onUpdateNotes={onUpdateNotes}
      />
    );

    // Checklist progress and click toggle
    expect(screen.getByText('0/1 ขั้นตอน')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: /ตรวจดิสก์/i }));
    expect(onUpdateNotes).toHaveBeenCalledWith(
      sampleEntry,
      '# ขั้นตอน\n- [x] ตรวจดิสก์\n```bash\ndf -h\n```'
    );

    // Copy specific code block
    fireEvent.click(screen.getByRole('button', { name: /คัดลอกชุดคำสั่ง/i }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('df -h');
    });
  });

  it('shares sanitized SOP text without leaking username or password', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: writeTextMock } });

    render(
      <SopViewerModal
        isOpen={true}
        entry={sampleEntry}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /แชร์ SOP/i }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    const sharedText = writeTextMock.mock.calls[0][0] as string;
    expect(sharedText).toContain('Production DB');
    expect(sharedText).toContain('df -h');
    expect(sharedText).not.toContain('DO-NOT-SHARE-PASSWORD');
    expect(sharedText).not.toContain('admin-secret');
  });
});
