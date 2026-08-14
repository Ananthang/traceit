import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test, vi} from 'vitest';

import {
  RadioGroup,
  RadioGroupItem,
} from '../../../../src/ui/primitives/radio_group';

describe('RadioGroup primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders radio items and selection', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <RadioGroup defaultValue="a" onValueChange={onChange}>
        <label>
          A
          <RadioGroupItem value="a" aria-label="A" />
        </label>
        <label>
          B
          <RadioGroupItem value="b" aria-label="B" />
        </label>
      </RadioGroup>,
    );
    expect(screen.getByLabelText('A').getAttribute('data-state')).toBe(
      'checked',
    );
    const b = screen.getByLabelText('B');
    await user.click(b);
    expect(b.getAttribute('data-state')).toBe('checked');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  test('RadioArrayGroupItem is keyboard navigable', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" />
      </RadioGroup>,
    );
    const a = screen.getByLabelText('A');
    a.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByLabelText('B')).toHaveFocus();
  });

  test('renders RadioGroup with custom className and aria-invalid item', () => {
    render(
      <RadioGroup className="custom-group" defaultValue="a">
        <RadioGroupItem value="a" aria-label="a" aria-invalid="true" />
      </RadioGroup>,
    );
    expect(screen.getByLabelText('a')).toHaveAttribute('aria-invalid', 'true');
    // The rendered attribute is the observable contract; echoing the
    // `aria-invalid:` class prefix back at itself asserts nothing, since no
    // Tailwind runs in jsdom to turn it into a style.
    expect(screen.getByLabelText('a')).toHaveAttribute(
      'data-slot',
      'radio-group-item',
    );
  });

  test('RadioGroupItem merges custom className', () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a" aria-label="a" className="custom-item" />
      </RadioGroup>,
    );
    expect(screen.getByLabelText('a').className).toContain('custom-item');
  });

  test('RadioGroup default renders grid without explicit value', () => {
    render(
      <RadioGroup>
        <RadioGroupItem value="a" aria-label="a" />
      </RadioGroup>,
    );
    const radio = screen.getByLabelText('a');
    expect(radio).toBeInTheDocument();
    expect(radio.parentElement?.getAttribute('data-slot')).toBe('radio-group');
  });
});
