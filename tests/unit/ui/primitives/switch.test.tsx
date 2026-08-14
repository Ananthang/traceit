import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {Switch} from '../../../../src/ui/primitives/switch';

describe('Switch primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders as a switch role with default size', () => {
    render(<Switch aria-label="Notifications" />);
    const sw = screen.getByRole('switch');
    expect(sw).toBeInTheDocument();
    expect(sw.getAttribute('data-slot')).toBe('switch');
    expect(sw.getAttribute('data-size')).toBe('default');
  });

  test('toggles state when clicked and fires onCheckedChange', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="On" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole('switch');
    await user.click(sw);
    expect(onCheckedChange).toHaveBeenNthCalledWith(1, true);
    await user.click(sw);
    expect(onCheckedChange).toHaveBeenNthCalledWith(2, false);
  });

  test('starts checked when defaultChecked is true', () => {
    render(<Switch defaultChecked aria-label="on" />);
    expect(screen.getByRole('switch')).toHaveAttribute('data-state', 'checked');
  });

  test('reflects controlled checked state', () => {
    render(<Switch checked aria-label="c" />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  test('respects disabled state', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Switch disabled onCheckedChange={onCheckedChange} aria-label="d" />,
    );
    expect(screen.getByRole('switch')).toBeDisabled();
    await user.click(screen.getByRole('switch'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  test('responds to keyboard Space to toggle', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="r" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole('switch');
    sw.focus();
    await user.keyboard(' ');
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  test('renders sm size variant', () => {
    render(<Switch size="sm" aria-label="s" />);
    expect(screen.getByRole('switch').getAttribute('data-size')).toBe('sm');
  });

  test('merges custom className', () => {
    render(<Switch className="switch-extra" aria-label="x" />);
    expect(screen.getByRole('switch').className).toContain('switch-extra');
  });
});
