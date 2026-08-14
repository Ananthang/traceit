import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {Label} from '../../../../src/ui/primitives/label';

describe('Label primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders a label role with text', () => {
    render(<Label>Email</Label>);
    const label = screen.getByText('Email');
    expect(label.tagName).toBe('LABEL');
    expect(label.getAttribute('data-slot')).toBe('label');
  });

  test('associates with a control via htmlFor', () => {
    render(
      <>
        <Label htmlFor="email-input">Email</Label>
        <input id="email-input" />
      </>,
    );
    const label = screen.getByText('Email');
    expect(label.getAttribute('for')).toBe('email-input');
  });

  test('merges custom className', () => {
    render(<Label className="extra">x</Label>);
    expect(screen.getByText('x').className).toContain('extra');
  });
});
