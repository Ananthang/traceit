import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Badge, badgeVariants} from '../../../../src/ui/primitives/badge';

describe('Badge primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a span with default variant', () => {
    render(<Badge>New</Badge>);
    const badge = screen.getByText('New');
    expect(badge.tagName).toBe('SPAN');
    expect(badge.getAttribute('data-slot')).toBe('badge');
    expect(badge.getAttribute('data-variant')).toBe('default');
  });

  test('renders every variant', () => {
    const variants = [
      'default',
      'secondary',
      'destructive',
      'outline',
      'ghost',
      'link',
    ] as const;
    for (const variant of variants) {
      const {unmount} = render(<Badge variant={variant}>{variant}</Badge>);
      expect(screen.getByText(variant).getAttribute('data-variant')).toBe(
        variant,
      );
      unmount();
    }
  });

  test('renders with omitted variant (default)', () => {
    render(<Badge>x</Badge>);
    expect(screen.getByText('x').getAttribute('data-variant')).toBe('default');
  });

  test('supports asChild rendering as an anchor', () => {
    render(
      <Badge asChild>
        <a href="/x">linked</a>
      </Badge>,
    );
    const link = screen.getByRole('link', {name: 'linked'});
    expect(link).toBeInTheDocument();
    expect(link.getAttribute('data-slot')).toBe('badge');
  });

  test('merges className', () => {
    render(<Badge className="custom">x</Badge>);
    expect(screen.getByText('x').className).toContain('custom');
  });

  test('supports aria-invalid state', () => {
    render(<Badge aria-invalid="true">x</Badge>);
    expect(screen.getByText('x')).toHaveAttribute('aria-invalid', 'true');
  });

  test('exposes badgeVariants cva function', () => {
    expect(badgeVariants({variant: 'destructive'})).toContain('bg-destructive');
  });
});
