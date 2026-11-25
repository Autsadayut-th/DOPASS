import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  ReadablePasswordModal,
  getCharClassName,
} from '../../src/components/modals/ReadablePasswordModal';

describe('ReadablePasswordModal Component', () => {
  it('assigns distinct color classes for letters, digits, and symbols', () => {
    expect(getCharClassName('O')).toContain('text-slate-100');
    expect(getCharClassName('0')).toContain('text-sky-400');
    expect(getCharClassName('@')).toContain('text-amber-400');
  });

  it('renders full password, character count, and closes on click', () => {
    const onClose = vi.fn();
    render(
      <ReadablePasswordModal
        isOpen={true}
        entry={{
          id: '1',
          title: 'Printer Finance',
          category: 'Work',
          username: 'admin',
          password: 'O0!l1',
          notes: '',
          isPinned: false,
          createdAt: 1,
          updatedAt: 1,
        }}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Printer Finance')).toBeDefined();
    expect(screen.getByTestId('large-password-display').textContent).toBe('O0!l1');
    expect(screen.getByText('รหัสผ่าน (5 ตัวอักษร)')).toBeDefined();

    fireEvent.click(screen.getByText('ปิดหน้าต่าง'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
