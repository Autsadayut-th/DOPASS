import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmModal } from '../../src/components/modals/ConfirmModal';

describe('ConfirmModal Component', () => {
  it('does not render when closed', () => {
    render(
      <ConfirmModal
        isOpen={false}
        title="ลบข้อมูล"
        message="ยืนยันหรือไม่"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('calls onConfirm and onCancel appropriately', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="ยืนยันการลบข้อมูล"
        message='ต้องการลบรายการ "VPN" ใช่หรือไม่?'
        confirmLabel="ลบรายการ"
        cancelLabel="ยกเลิก"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('ยืนยันการลบข้อมูล')).toBeDefined();
    expect(screen.getByText('ต้องการลบรายการ "VPN" ใช่หรือไม่?')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'ลบรายการ' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'ยกเลิก' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
