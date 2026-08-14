import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {Checkbox} from '../../../../src/ui/primitives/checkbox';

describe('Checkbox primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a checkbox role', () => {
    render(<Checkbox aria-label="Accept" />);
    const checkbox = screen.getByRole('checkbox', {name: 'Accept'});
    expect(checkbox).toBeInTheDocument();
    expect(checkbox.getAttribute('data-slot')).toBe('checkbox');
  });

  test('toggles state when clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" onCheckedChange={onChange} />);
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'});
    await user.click(checkbox);
    expect(onChange).toHaveBeenNthCalledWith(1, true);
    await user.click(checkbox);
    expect(onChange).toHaveBeenNthCalledWith(2, false);
  });

  test('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" disabled onCheckedChange={onChange} />);
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'});
    expect(checkbox).toBeDisabled();
    await user.click(checkbox);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('is keyboard activatable via Space', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" onCheckedChange={onChange} />);
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'});
    checkbox.focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test('reflects a checked state', () => {
    render(<Checkbox aria-label="Agree" checked />);
    const checkbox = screen.getByRole('checkbox', {name: 'Agree'});
    expect(checkbox).toHaveAttribute('data-state', 'checked');
  });

  test('reflects aria-invalid when provided', () => {
    render(<Checkbox aria-invalid="true" aria-label="ok" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  test('merges className', () => {
    render(<Checkbox aria-label="ok" className="extra" />);
    expect(screen.getByRole('checkbox').className).toContain('extra');
  });
});
