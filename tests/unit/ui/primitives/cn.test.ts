import {describe, expect, test} from 'vitest';

import {cn} from '../../../../src/ui/primitives/cn';

describe('cn helper', () => {
  test('merges class names via clsx', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  test('dedupes conflicting tailwind utilities via twMerge', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  test('handles conditional and nested inputs', () => {
    expect(cn('x', false, null, undefined, {y: true, z: false}, ['a'])).toBe(
      'x y a',
    );
  });

  test('returns empty string for no inputs', () => {
    expect(cn()).toBe('');
  });

  test('later inputs win for tailwind conflicts', () => {
    expect(cn('px-2', 'px-3', 'px-4')).toBe('px-4');
  });
});
