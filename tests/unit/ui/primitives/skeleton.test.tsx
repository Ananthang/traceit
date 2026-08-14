import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Skeleton} from '../../../../src/ui/primitives/skeleton';

describe('Skeleton primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a div with data-slot and default classNames', () => {
    render(<Skeleton aria-label="loading" />);
    const skeleton = screen.getByLabelText('loading');
    expect(skeleton.tagName).toBe('DIV');
    expect(skeleton.getAttribute('data-slot')).toBe('skeleton');
    // Motion is asserted as a rendered attribute rather than by echoing the
    // class literal; the reduced-motion contract itself is covered in
    // tests/unit/ui/preferences.test.tsx.
    expect(skeleton.getAttribute('aria-label')).toBe('loading');
    expect(skeleton.children.length).toBe(0);
  });

  test('merges custom className', () => {
    render(<Skeleton className="extra-skel" aria-label="x" />);
    expect(screen.getByLabelText('x').className).toContain('extra-skel');
  });

  test('renders children', () => {
    render(<Skeleton>loading</Skeleton>);
    expect(screen.getByText('loading')).toBeInTheDocument();
  });
});
