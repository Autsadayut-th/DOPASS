import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EntryCard } from '../../src/components/vault/EntryCard';
import { DopasEntry } from '../../src/types/entry';

const passwordEntry: DopasEntry = {
  id: 'card-1',
  title: 'Winspeed บางแวก',
  category: 'Work',
  url: '',
  username: 'itsupport',
  password: 'Intermed01',
  notes: '',
  isPinned: true,
  createdAt: 1000,
  updatedAt: 2000,
};

const sopOnlyEntry: DopasEntry = {
  id: 'card-2',
  title: 'ตั้งค่าหน้ากระดาษ BR',
  category: 'Work',
  url: '',
  username: '',
  password: '',
  notes: '- [ ] เลือกกระดาษ A5 แนวนอน',
  isPinned: false,
  createdAt: 1000,
  updatedAt: 2000,
};

describe('EntryCard Component (Option A Clean Notebook)', () => {
  it('opens Detail Sheet on card tap and triggers Glance Password without bubbling', () => {
    const onOpenDetail = vi.fn();
    const onExpandPassword = vi.fn();

    render(
      <EntryCard
        entry={passwordEntry}
        onOpenDetail={onOpenDetail}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTogglePin={vi.fn()}
        onExpandPassword={onExpandPassword}
      />
    );

    // No delete button clutter in clean card mode
    expect(screen.queryByRole('button', { name: 'Delete entry' })).toBeNull();

    // Tap Eye button -> opens ReadablePasswordModal without triggering onOpenDetail
    fireEvent.click(screen.getByRole('button', { name: /ดูรหัสผ่านขนาดใหญ่ของ/i }));
    expect(onExpandPassword).toHaveBeenCalledWith(passwordEntry);
    expect(onOpenDetail).not.toHaveBeenCalled();

    // Tap card itself -> opens Detail Sheet
    fireEvent.click(screen.getByText('Winspeed บางแวก'));
    expect(onOpenDetail).toHaveBeenCalledWith(passwordEntry);
  });

  it('renders clean SOP preview without Eye button for SOP-only entry', () => {
    const onOpenDetail = vi.fn();

    render(
      <EntryCard
        entry={sopOnlyEntry}
        onOpenDetail={onOpenDetail}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onTogglePin={vi.fn()}
        onExpandPassword={vi.fn()}
      />
    );

    expect(screen.getByText('ตั้งค่าหน้ากระดาษ BR')).toBeDefined();
    expect(screen.getByText('เลือกกระดาษ A5 แนวนอน')).toBeDefined();
    expect(screen.queryByRole('button', { name: /ดูรหัสผ่านขนาดใหญ่ของ/i })).toBeNull();

    fireEvent.click(screen.getByText('ตั้งค่าหน้ากระดาษ BR'));
    expect(onOpenDetail).toHaveBeenCalledWith(sopOnlyEntry);
  });
});
