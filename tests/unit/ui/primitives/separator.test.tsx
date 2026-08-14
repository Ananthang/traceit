import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Separator} from '../../../../src/ui/primitives/separator';

describe('Separator primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('default horizontal separator is decorative', () => {
    render(<Separator />);
    const sep = document.body.querySelector('[data-slot="separator"]');
    expect(sep).not.toBeNull();
    expect(sep?.getAttribute('data-orientation')).toBe('horizontal');
    expect(sep?.getAttribute('role')).toBe('none');
  });

  test('vertical separator sets orientation', () => {
    render(<Separator orientation="vertical" />);
    const sep = screen.getByRole('none');
    expect(sep.getAttribute('data-orientation')).toBe('vertical');
  });

  test('non-decorative separator has role separator', () => {
    render(<Separator decorative={false} aria-orientation="horizontal" />);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  test('merges custom className', () => {
    render(<Separator className="custom-sep" />);
    expect(screen.getByRole('none').className).toContain('custom-sep');
  });
});
