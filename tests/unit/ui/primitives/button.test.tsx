import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {Button, buttonVariants} from '../../../../src/ui/primitives/button';

describe('Button primitive', () => {
  afterEach(() => {
    cleanup();
  });
  test('renders a button with default variant and size', () => {
    render(<Button>Click</Button>);
    const button = screen.getByRole('button', {name: 'Click'});
    expect(button).toBeInTheDocument();
    expect(button.getAttribute('data-variant')).toBe('default');
    expect(button.getAttribute('data-size')).toBe('default');
    expect(button.getAttribute('data-slot')).toBe('button');
  });

  test('responds to click and keyboard interaction', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    const button = screen.getByRole('button', {name: 'Go'});
    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  test('does not fire handlers when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const button = screen.getByRole('button', {name: 'Disabled'});
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('renders every variant', () => {
    const variants = [
      'default',
      'destructive',
      'outline',
      'secondary',
      'ghost',
      'link',
    ] as const;
    for (const variant of variants) {
      const {unmount} = render(<Button variant={variant}>{variant}</Button>);
      expect(
        screen
          .getByRole('button', {name: variant})
          .getAttribute('data-variant'),
      ).toBe(variant);
      unmount();
    }
  });

  test('renders every size', () => {
    const sizes = [
      'default',
      'xs',
      'sm',
      'lg',
      'icon',
      'icon-xs',
      'icon-sm',
      'icon-lg',
    ] as const;
    for (const size of sizes) {
      const {unmount} = render(<Button size={size}>{size}</Button>);
      expect(
        screen.getByRole('button', {name: size}).getAttribute('data-size'),
      ).toBe(size);
      unmount();
    }
  });

  test('falls back to default variants when omitted', () => {
    render(<Button>x</Button>);
    const button = screen.getByRole('button');
    expect(button.getAttribute('data-variant')).toBe('default');
    expect(button.getAttribute('data-size')).toBe('default');
  });

  test('supports asChild with a single child element', () => {
    render(
      <Button asChild>
        <a href="#">Link</a>
      </Button>,
    );
    const link = screen.getByRole('link', {name: 'Link'});
    expect(link).toBeInTheDocument();
    expect(link.getAttribute('data-slot')).toBe('button');
    expect(link.getAttribute('data-variant')).toBe('default');
  });

  test('merges custom className', () => {
    render(<Button className="extra-class">x</Button>);
    expect(screen.getByRole('button').className).toContain('extra-class');
  });

  test('supports aria-invalid state', () => {
    render(<Button aria-invalid="true">x</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-invalid', 'true');
  });

  test('exposes buttonVariants cva function', () => {
    expect(buttonVariants({variant: 'destructive'})).toContain(
      'bg-destructive',
    );
  });
});
