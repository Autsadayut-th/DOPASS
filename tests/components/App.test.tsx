import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../../src/App';
import { saveEntry } from '../../src/services/storage';

describe('App Integration (Option A UX/UI + Legacy Flows)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.restoreAllMocks();
  });

  it('supports theme toggle, tap-to-open Detail Sheet, glance password, detailed view toggle, and category auto-reset on delete', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: writeTextMock } });

    saveEntry({
      title: 'Core Router',
      category: 'Network',
      url: '10.0.0.1',
      username: 'netadmin',
      password: 'Net#99',
      notes: '- [ ] Check uplink',
      isPinned: false,
    });
    saveEntry({
      title: 'Office VPN',
      category: 'Work',
      url: 'https://vpn.local',
      username: 'staff',
      password: 'Vpn@12',
      notes: '',
      isPinned: false,
    });

    render(<App />);

    // 1. Both entries visible in clean card mode
    expect(screen.getByText('Core Router')).toBeDefined();
    expect(screen.getByText('Office VPN')).toBeDefined();

    // 2. 1-tap theme toggle in header switches paper <-> dark
    fireEvent.click(screen.getByRole('button', { name: 'สลับธีมสมุดจด' }));
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    // 3. Glance password button opens ReadablePasswordModal directly
    fireEvent.click(screen.getByRole('button', { name: 'ดูรหัสผ่านขนาดใหญ่ของ Core Router' }));
    expect(screen.getByTestId('large-password-display').textContent).toBe('Net#99');
    fireEvent.click(screen.getAllByRole('button', { name: 'ปิดหน้าต่าง' })[0]);

    // 4. Toggle to detailed inline card view & back
    fireEvent.click(screen.getByRole('button', { name: 'สลับเป็นมุมมองการ์ดเต็ม' }));
    expect(screen.getAllByRole('button', { name: 'Delete entry' }).length).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: 'สลับเป็นมุมมองสมุดย่อ' }));
    expect(screen.queryByRole('button', { name: 'Delete entry' })).toBeNull();

    // 5. Filter by custom category 'Network', open Detail Sheet, delete its only entry -> resets back to 'All'
    fireEvent.click(screen.getByRole('button', { name: 'Network' }));
    expect(screen.queryByText('Office VPN')).toBeNull();
    expect(screen.getByText('Core Router')).toBeDefined();

    fireEvent.click(screen.getByText('Core Router'));
    expect(screen.getByTestId('detail-password-display').textContent).toBe('Net#99');

    fireEvent.click(screen.getByRole('button', { name: 'ลบรายการ' }));
    const deleteButtons = screen.getAllByRole('button', { name: 'ลบรายการ' });
    fireEvent.click(deleteButtons[deleteButtons.length - 1]);

    // Category filter auto-reset to 'All', so 'Office VPN' reappears instead of stranded empty state
    await waitFor(() => {
      expect(screen.queryByText('Core Router')).toBeNull();
      expect(screen.getByText('Office VPN')).toBeDefined();
    });
  });
});
