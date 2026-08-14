import {render, screen} from '@testing-library/react';
import {describe, expect, test} from 'vitest';

import {CircleCheckIcon, DecorativeIcon} from '../../../src/ui/icons';

describe('AD-18 Lucide icon catalog', () => {
  test('re-exports a tree-shaken named icon that renders as an svg', () => {
    // `typeof` is satisfied by any forwardRef/memo value, including the wrong
    // icon — render it and check the identifying markup instead.
    const {container} = render(<CircleCheckIcon />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('class')).toContain('lucide-circle-check');
  });

  test('DecorativeIcon is hidden from the accessibility tree', () => {
    const {container} = render(
      <DecorativeIcon icon={CircleCheckIcon} aria-label="check" />,
    );
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(svg?.getAttribute('data-decorative')).toBe('true');
    // Decorative icons never expose their own accessible name, and the caller
    // cannot opt out of that: the a11y contract is applied after their props.
    expect(() => screen.getByRole('img')).toThrow();
    expect(() => screen.getByLabelText('check')).toThrow();
    expect(svg?.getAttribute('aria-label')).toBeNull();
  });

  test('a meaningful icon control receives its name from the control, not the icon', () => {
    const {container} = render(
      <button type="button" aria-label="Confirm">
        <DecorativeIcon icon={CircleCheckIcon} />
      </button>,
    );
    expect(screen.getByRole('button', {name: 'Confirm'})).toBeInTheDocument();
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });
});
