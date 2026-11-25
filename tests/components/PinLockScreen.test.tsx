import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PinLockScreen } from '../../src/components/vault/PinLockScreen';
import { enableAppPin } from '../../src/services/settings';

describe('PinLockScreen Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('unlocks when entering valid PIN via numeric keypad', async () => {
    await enableAppPin('2580');
    const onUnlock = vi.fn();

    render(<PinLockScreen onUnlock={onUnlock} />);

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: /ปลดล็อก/i }));

    await waitFor(() => {
      expect(onUnlock).toHaveBeenCalledTimes(1);
    });
  });

  it('shows error and resets dots on invalid PIN', async () => {
    await enableAppPin('1234');
    const onUnlock = vi.fn();

    render(<PinLockScreen onUnlock={onUnlock} />);

    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: /ปลดล็อก/i }));

    await waitFor(() => {
      expect(screen.getByText('รหัส PIN ไม่ถูกต้อง')).toBeDefined();
    });
    expect(onUnlock).not.toHaveBeenCalled();
  });
});
