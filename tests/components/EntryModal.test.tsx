import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EntryModal, evaluatePasswordStrength } from '../../src/components/modals/EntryModal';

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

    fireEvent.change(screen.getByPlaceholderText(/ชื่อระบบ หรือ หัวข้อโน้ต/i), {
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

  it('does not render random password generator and shows live colorized password preview', () => {
    render(<EntryModal isOpen={true} onSave={vi.fn()} onClose={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /สุ่มรหัส/i })).toBeNull();

    fireEvent.change(screen.getByPlaceholderText(/รหัสผ่าน/i), {
      target: { value: 'Ab9!' },
    });

    expect(screen.getByTestId('entry-password-preview').textContent).toBe('Ab9!');
  });

  it('switches to SOP-only mode, inserts checklist snippet, and shows custom categories', () => {
    render(
      <EntryModal
        isOpen={true}
        existingCategories={['Printer']}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    // Custom existing category appears as quick pill
    expect(screen.getByRole('button', { name: 'Printer' })).toBeDefined();

    // Switch to SOP-only mode hides username/password inputs
    fireEvent.click(screen.getByRole('tab', { name: /SOP ล้วน/i }));
    expect(screen.queryByPlaceholderText(/Username หรือ Email/i)).toBeNull();

    // Quick insert checklist snippet
    fireEvent.click(screen.getByRole('button', { name: /เช็คลิสต์/i }));
    const sopTextarea = screen.getByPlaceholderText(/เช่น ขั้นตอนที่ 1/i) as HTMLTextAreaElement;
    expect(sopTextarea.value).toContain('- [ ] ');
  });

  it('evaluates password strength levels accurately', () => {
    expect(evaluatePasswordStrength('')).toBeNull();
    expect(evaluatePasswordStrength('1234')?.level).toBe(1);
    expect(evaluatePasswordStrength('Intermed01')?.level).toBe(2);
    expect(evaluatePasswordStrength('SecureVault#2026')?.level).toBe(3);
  });
});
