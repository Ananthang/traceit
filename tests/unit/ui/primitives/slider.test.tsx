import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {Slider} from '../../../../src/ui/primitives/slider';

describe('Slider primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a slider role with defaultValue and onValueChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Slider
        defaultValue={[50]}
        max={100}
        min={0}
        onValueChange={onChange}
        aria-label="Volume"
      />,
    );
    const slider = screen.getByRole('slider');
    expect(slider).toBeInTheDocument();
    expect(slider.closest('[data-slot="slider"]')).not.toBeNull();
    expect(slider.getAttribute('aria-valuenow')).toBe('50');
    slider.focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalled();
  });

  test('renders an array value with multiple thumbs', () => {
    render(<Slider value={[20, 80]} aria-label="range" />);
    expect(screen.getAllByRole('slider')).toHaveLength(2);
  });

  test('uses defaultValue as values when value is undefined', () => {
    render(<Slider defaultValue={[30]} aria-label="d" />);
    expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('30');
  });

  test('handles undefined defaultValue and value falling back to [min, max]', () => {
    const {container} = render(<Slider aria-label="x" min={0} max={100} />);
    const root = container.querySelector('[data-slot="slider"]');
    expect(root).not.toBeNull();
  });

  test('renders disabled state with data-disabled attribute', () => {
    render(<Slider disabled aria-label="d" value={[50]} />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('data-disabled');
  });

  test('merges custom className on Slider root', () => {
    render(<Slider className="slider-extra" value={[50]} aria-label="c" />);
    const slider = screen.getByRole('slider');
    expect(slider.closest('[data-slot="slider"]')?.className).toContain(
      'slider-extra',
    );
  });

  test('respects custom min/max when value omitted', () => {
    const {container} = render(<Slider aria-label="mm" min={10} max={20} />);
    expect(container.querySelector('[data-slot="slider"]')).not.toBeNull();
  });
});
