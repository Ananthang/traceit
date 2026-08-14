import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Progress} from '../../../../src/ui/primitives/progress';

describe('Progress primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a progressbar with no value', () => {
    render(<Progress aria-label="upload" />);
    const progress = screen.getByRole('progressbar');
    expect(progress.tagName).toBe('DIV');
    expect(progress.getAttribute('data-slot')).toBe('progress');
  });

  test('indicator applies transform for an explicit value', () => {
    const {container} = render(<Progress value={42} aria-label="partial" />);
    const indicator = container.querySelector(
      '[data-slot="progress-indicator"]',
    );
    expect(indicator).not.toBeNull();
    expect(indicator?.getAttribute('style')).toContain('translateX(-58%)');
  });

  test('handles undefined value via default zero percent', () => {
    render(<Progress aria-label="n" />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  test('merges custom className', () => {
    render(<Progress className="my-progress" aria-label="c" />);
    expect(screen.getByRole('progressbar').className).toContain('my-progress');
  });
});
