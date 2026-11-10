import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EntryModal } from '../src/components/EntryModal';

describe('EntryModal Component', () => {
  it('renders correctly when open and populates initial values if editing', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <EntryModal
        isOpen={true}
        entry={{
          id: '123',
          title: 'VPN Office',
          category: 'Work',
          username: 'somchai',
          password: 'pass',
          notes: 'steps',
          isPinned: true,
          createdAt: 100,
          updatedAt: 100,
        }}
        onSave={onSave}
        onClose={onClose}
      />
    );

    expect(screen.getByDisplayValue('VPN Office')).toBeDefined();
    expect(screen.getByDisplayValue('somchai')).toBeDefined();
    expect(screen.getByDisplayValue('pass')).toBeDefined();
  });

  it('calls onSave with updated values on submit', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(<EntryModal isOpen={true} onSave={onSave} onClose={onClose} />);

    fireEvent.change(screen.getByPlaceholderText(/ชื่อระบบ เช่น VPN, Server/i), {
      target: { value: 'New System' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Username หรือ Email/i), {
      target: { value: 'user@test.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/รหัสผ่าน/i), {
      target: { value: 'secretPass!' },
    });

    const submitBtn = screen.getByRole('button', { name: /บันทึกข้อมูล/i });
    fireEvent.click(submitBtn);

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New System',
        username: 'user@test.com',
        password: 'secretPass!',
      })
    );
  });
});

