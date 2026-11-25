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

    // Now plaintext password should be visible
    expect(screen.getByText('superSecretPassword')).toBeDefined();
  });

  it('renders URL link when provided', () => {
    render(<CredentialBox username="user1" password="pass" url="https://example.com" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://example.com');
  });
});

