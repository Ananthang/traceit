import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../../src/ui/primitives/alert';

describe('Alert primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('Alert renders with role alert and default variant', () => {
    render(<Alert>Heads up</Alert>);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toBe('Heads up');
    expect(alert.getAttribute('data-slot')).toBe('alert');
  });

  test('Alert destructive variant is distinguishable from the default', () => {
    const {unmount} = render(<Alert variant="destructive">Danger</Alert>);
    const destructive = screen.getByRole('alert');
    expect(destructive.textContent).toBe('Danger');
    expect(destructive.getAttribute('data-variant')).toBe('destructive');
    const destructiveClass = destructive.className;
    unmount();

    render(<Alert>No variant</Alert>);
    const fallback = screen.getByRole('alert');
    expect(fallback.textContent).toBe('No variant');
    expect(fallback.getAttribute('data-variant')).toBe('default');
    expect(fallback.className).not.toBe(destructiveClass);
  });

  test('Alert is unframed: no card surface or border box', () => {
    // DESIGN.md specifies an unframed inline operational state and prohibits
    // decorative cards, so the stock shadcn card treatment must not return.
    render(<Alert>Unframed</Alert>);
    const className = screen.getByRole('alert').className;
    for (const framing of ['rounded-lg', 'border', 'bg-card']) {
      expect(className, `${framing} reintroduces a card frame`).not.toContain(
        framing,
      );
    }
  });

  test('Alert merges className', () => {
    render(<Alert className="extra">x</Alert>);
    expect(screen.getByRole('alert').className).toContain('extra');
  });

  test('AlertTitle renders its children', () => {
    render(<AlertTitle>Title here</AlertTitle>);
    expect(screen.getByText('Title here')).toBeInTheDocument();
  });

  test('AlertDescription renders its children', () => {
    render(<AlertDescription>Description here</AlertDescription>);
    expect(screen.getByText('Description here')).toBeInTheDocument();
  });

  test('AlertTitle and AlertDescription merge className', () => {
    const {container} = render(
      <>
        <AlertTitle className="t">T</AlertTitle>
        <AlertDescription className="d">D</AlertDescription>
      </>,
    );
    expect(container.querySelector('.t')).not.toBeNull();
    expect(container.querySelector('.d')).not.toBeNull();
  });
});
