import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Textarea} from '../../../../src/ui/primitives/textarea';

describe('Textarea primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a textarea element', () => {
    render(<Textarea aria-label="notes" placeholder="Notes" />);
    const t = screen.getByLabelText('notes');
    expect(t.tagName).toBe('TEXTAREA');
    expect(t.getAttribute('data-slot')).toBe('textarea');
  });

  test('merges className', () => {
    render(<Textarea aria-label="n" className="extra-ta" />);
    expect(screen.getByLabelText('n').className).toContain('extra-ta');
  });

  test('reflects aria-invalid state', () => {
    render(<Textarea aria-invalid="true" aria-label="i" />);
    expect(screen.getByLabelText('i')).toHaveAttribute('aria-invalid', 'true');
  });

  test('reflects disabled state', () => {
    render(<Textarea disabled aria-label="d" />);
    expect(screen.getByLabelText('d')).toBeDisabled();
  });
});
