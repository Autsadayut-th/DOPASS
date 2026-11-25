import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EntryDetailModal } from '../../src/components/modals/EntryDetailModal';
import { DopasEntry } from '../../src/types/entry';

const sampleEntry: DopasEntry = {
  id: 'entry-1',
  title: 'Admin เครื่องปริ้นห้องการเงิน',
  category: 'Work',
  url: '172.22.96.37',
  username: 'admin',
  password: 'Ab9!',
  notes: '- [ ] ตรวจ IP\n```bash\nping 172.22.96.37\n```',
  isPinned: false,
  createdAt: 1000,
  updatedAt: 2000,
};

describe('EntryDetailModal Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders link, username, colorized password, and interactive SOP in one sheet', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: writeTextMock } });

    const onUpdateNotes = vi.fn();
    const onTogglePin = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onClose = vi.fn();

    render(
      <EntryDetailModal
        isOpen={true}
        entry={sampleEntry}
        showCopyButtons={true}
        onClose={onClose}
        onEdit={onEdit}
        onDelete={onDelete}
        onTogglePin={onTogglePin}
        onUpdateNotes={onUpdateNotes}
      />
    );

    expect(screen.getByText('Admin เครื่องปริ้นห้องการเงิน')).toBeDefined();
    expect(screen.getByTestId('detail-password-display').textContent).toBe('Ab9!');

    // Copy password
    fireEvent.click(screen.getByRole('button', { name: 'Copy Password' }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('Ab9!');
    });

    // Toggle checklist inside sheet
    fireEvent.click(screen.getByRole('button', { name: /ตรวจ IP/i }));
    expect(onUpdateNotes).toHaveBeenCalledWith(
      sampleEntry,
      '- [x] ตรวจ IP\n```bash\nping 172.22.96.37\n```'
    );

    // Pin toggle
    fireEvent.click(screen.getByRole('button', { name: 'Toggle pin' }));
    expect(onTogglePin).toHaveBeenCalledWith('entry-1');

    // Delete button safely inside footer
    fireEvent.click(screen.getByRole('button', { name: 'ลบรายการ' }));
    expect(onDelete).toHaveBeenCalledWith('entry-1');

    // Edit closes detail sheet and opens edit modal
    fireEvent.click(screen.getByRole('button', { name: /แก้ไข/i }));
    expect(onClose).toHaveBeenCalled();
    expect(onEdit).toHaveBeenCalledWith(sampleEntry);
  });

  it('hides copy buttons when showCopyButtons is false', () => {
    render(
      <EntryDetailModal
        isOpen={true}
        entry={sampleEntry}
        showCopyButtons={false}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTogglePin={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Copy Link' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copy Username' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copy Password' })).toBeNull();
  });
});
