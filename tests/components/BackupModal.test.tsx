import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BackupModal } from '../../src/components/modals/BackupModal';
import { getEntries } from '../../src/services/storage';

describe('BackupModal Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('restores entries via pasted JSON text', async () => {
    const onDataRestored = vi.fn();
    render(<BackupModal isOpen={true} onClose={vi.fn()} onDataRestored={onDataRestored} />);

    fireEvent.click(screen.getByRole('button', { name: /วาง JSON/i }));

    const validBackup = JSON.stringify({
      version: 1,
      exportedAt: Date.now(),
      entries: [
        {
          id: 'pasted-1',
          title: 'Pasted Vault Entry',
          category: 'Work',
          username: 'tester',
          password: 'pw',
          notes: 'step 1',
          isPinned: true,
          createdAt: 1000,
          updatedAt: 1000,
        },
      ],
    });

    fireEvent.change(screen.getByPlaceholderText(/วางข้อความ JSON ที่นี่/i), {
      target: { value: validBackup },
    });
    fireEvent.click(screen.getByRole('button', { name: /กู้คืนจากข้อความ JSON/i }));

    await waitFor(() => {
      expect(onDataRestored).toHaveBeenCalledTimes(1);
    });
    expect(getEntries().find((e) => e.id === 'pasted-1')?.title).toBe('Pasted Vault Entry');
  });

  it('shows an error message when pasted JSON is invalid', async () => {
    const onDataRestored = vi.fn();
    render(<BackupModal isOpen={true} onClose={vi.fn()} onDataRestored={onDataRestored} />);

    fireEvent.click(screen.getByRole('button', { name: /วาง JSON/i }));
    fireEvent.change(screen.getByPlaceholderText(/วางข้อความ JSON ที่นี่/i), {
      target: { value: '{ not valid json' },
    });
    fireEvent.click(screen.getByRole('button', { name: /กู้คืนจากข้อความ JSON/i }));

    await waitFor(() => {
      expect(screen.getByText(/ไม่สามารถกู้คืนได้/i)).toBeDefined();
    });
    expect(onDataRestored).not.toHaveBeenCalled();
  });

  it('clears sensitive passphrase state when closed externally (e.g. Android back button)', () => {
    const { rerender } = render(
      <BackupModal isOpen={true} onClose={vi.fn()} onDataRestored={vi.fn()} />
    );

    const passInput = screen.getByPlaceholderText(/ใส่ Passphrase หากต้องการเข้ารหัส/i) as HTMLInputElement;
    fireEvent.change(passInput, { target: { value: 'my-secret-pass' } });
    expect(passInput.value).toBe('my-secret-pass');

    // Simulate closing externally via Android back button (isOpen -> false -> true)
    rerender(<BackupModal isOpen={false} onClose={vi.fn()} onDataRestored={vi.fn()} />);
    rerender(<BackupModal isOpen={true} onClose={vi.fn()} onDataRestored={vi.fn()} />);

    const reopenedInput = screen.getByPlaceholderText(/ใส่ Passphrase หากต้องการเข้ารหัส/i) as HTMLInputElement;
    expect(reopenedInput.value).toBe('');
  });
});
