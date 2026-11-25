import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { highlightMatch } from '../../src/utils/highlightText';

describe('highlightMatch Utility', () => {
  it('wraps matched substring case-insensitively in <mark>', () => {
    const { container } = render(
      <div>{highlightMatch('Admin เครื่องปริ้นห้องการเงิน', 'admin')}</div>
    );
    const mark = container.querySelector('mark');
    expect(mark?.textContent).toBe('Admin');
  });

  it('handles regex special characters safely without throwing', () => {
    const { container } = render(
      <div>{highlightMatch('Database (Prod) 172.22.96.37', '(prod)')}</div>
    );
    const mark = container.querySelector('mark');
    expect(mark?.textContent).toBe('(Prod)');
  });

  it('returns plain text without <mark> when query is empty', () => {
    const { container } = render(<div>{highlightMatch('Winspeed', '')}</div>);
    expect(container.querySelector('mark')).toBeNull();
    expect(container.textContent).toBe('Winspeed');
  });
});
