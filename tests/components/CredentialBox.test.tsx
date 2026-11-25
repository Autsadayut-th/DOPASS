import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CredentialBox } from '../../src/components/vault/CredentialBox';

describe('CredentialBox Component', () => {
  it('masks password by default and reveals on eye button click', () => {
    render(<CredentialBox username="admin" password="superSecretPassword" />);
    
    // Initially should show bullets/dots or masked input
    expect(screen.queryByText('superSecretPassword')).toBeNull();
    expect(screen.getByText('••••••••••••')).toBeDefined();

    // Click reveal button
    const toggleBtn = screen.getByLabelText(/toggle password visibility/i);
    fireEvent.click(toggleBtn);

    // Now plaintext password should be visible (colorized per character)
    expect(screen.queryByText('••••••••••••')).toBeNull();
    expect(document.body.textContent).toContain('superSecretPassword');
  });

  it('hides copy buttons when showCopyButtons is false and triggers expand password', () => {
    const onExpand = vi.fn();
    render(
      <CredentialBox
        username="itsupport"
        password="Intermed01"
        url="172.22.96.37"
        showCopyButtons={false}
        onExpandPassword={onExpand}
      />
    );

    expect(screen.queryByLabelText('Copy Link')).toBeNull();
    expect(screen.queryByLabelText('Copy Username')).toBeNull();
    expect(screen.queryByLabelText('Copy Password')).toBeNull();

    fireEvent.click(screen.getByLabelText('ขยายดูรหัสผ่านขนาดใหญ่'));
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it('renders URL link when provided', () => {
    render(<CredentialBox username="user1" password="pass" url="https://example.com" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://example.com');
  });

  it('auto-links IPv4 addresses and hides empty username row', () => {
    render(<CredentialBox username="" password="printerPass" url="172.22.96.37" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('http://172.22.96.37');
    expect(screen.queryByText('User:')).toBeNull();
    expect(screen.getByLabelText('Copy Link')).toBeDefined();
  });

  it('renders nothing for SOP-only entries with no credentials', () => {
    const { container } = render(<CredentialBox username="" password="" url="" />);
    expect(container.firstChild).toBeNull();
  });
});

