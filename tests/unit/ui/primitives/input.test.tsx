import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {Input} from '../../../../src/ui/primitives/input';

describe('Input primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders an input with given placeholder and type text', () => {
    render(<Input placeholder="Enter your name" />);
    const input = screen.getByPlaceholderText('Enter your name');
    expect(input.tagName).toBe('INPUT');
    expect(input.getAttribute('type')).toBeNull(); // type= undefined -> attribute not set
    expect(input.getAttribute('data-slot')).toBe('input');
  });

  test('forwards value and onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Input onChange={onChange} aria-label="email" placeholder="email" />,
    );
    const input = screen.getByLabelText('email');
    await user.type(input, 'x');
    expect(onChange).toHaveBeenCalled();
  });

  test('renders with explicit type and aria-invalid', () => {
    render(<Input type="email" aria-invalid="true" aria-label="e" />);
    const input = screen.getByLabelText('e');
    expect(input.getAttribute('type')).toBe('email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  test('renders disabled and does not accept input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Input disabled onChange={onChange} aria-label="d" placeholder="p" />,
    );
    const input = screen.getByLabelText('d');
    expect(input).toBeDisabled();
    await user.type(input, 'x');
    expect(onChange).not.toHaveBeenCalled();
  });

  test('merges custom className', () => {
    render(<Input className="extra" aria-label="cls" />);
    expect(screen.getByLabelText('cls').className).toContain('extra');
  });
});
