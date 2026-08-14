import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {ScrollArea, ScrollBar} from '../../../../src/ui/primitives/scroll_area';

describe('ScrollArea primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders scroll area with content and bundled vertical scrollbar', () => {
    const {container} = render(
      <ScrollArea type="always" aria-label="log">
        <span>Scrollable content</span>
      </ScrollArea>,
    );
    expect(screen.getByText('Scrollable content')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="scroll-area"]')).not.toBeNull();
    expect(
      container.querySelector('[data-slot="scroll-area-viewport"]'),
    ).not.toBeNull();
  });

  test('renders ScrollArea with custom className', () => {
    const {container} = render(
      <ScrollArea className="area-extra">
        <span>x</span>
      </ScrollArea>,
    );
    const area = container.querySelector('[data-slot="scroll-area"]');
    expect(area?.className).toContain('area-extra');
  });

  test('ScrollArea mounts a scrollbar for both axes', () => {
    // Mounting only the vertical bar leaves horizontal overflow with no visible
    // or draggable control.
    const {container} = render(
      <ScrollArea type="always">
        <span>x</span>
      </ScrollArea>,
    );
    const orientations = Array.from(
      container.querySelectorAll('[data-slot="scroll-area-scrollbar"]'),
    ).map((bar) => bar.getAttribute('data-orientation'));
    expect(orientations).toContain('vertical');
    expect(orientations).toContain('horizontal');
  });

  test('the viewport is reachable by keyboard', () => {
    // A scrollable region that cannot take focus is unusable without a pointer
    // (WCAG 2.1.1), and makes its own focus-visible styling unreachable.
    const {container} = render(
      <ScrollArea type="always">
        <span>x</span>
      </ScrollArea>,
    );
    const viewport = container.querySelector(
      '[data-slot="scroll-area-viewport"]',
    );
    expect(viewport?.getAttribute('tabindex')).toBe('0');
  });

  test('ScrollBar honours an explicit orientation', () => {
    const {container} = render(
      <ScrollArea type="always">
        <ScrollBar orientation="horizontal" className="explicit-bar" />
      </ScrollArea>,
    );
    const bar = container.querySelector('.explicit-bar');
    expect(bar?.getAttribute('data-orientation')).toBe('horizontal');
  });

  test('ScrollBar accepts custom className', () => {
    const {container} = render(
      <ScrollArea type="always">
        <ScrollBar className="bar-custom" />
      </ScrollArea>,
    );
    const bar = container.querySelector('.bar-custom');
    expect(bar?.getAttribute('data-slot')).toBe('scroll-area-scrollbar');
  });

  // Radix renders ScrollAreaCorner only once both scrollbars have real measured
  // sizes, which jsdom never produces, so there is no honest DOM assertion for
  // it here. Its presence is covered by the accessibility spec that runs in a
  // real browser; the structural tests above cover the rest of the tree.
});
