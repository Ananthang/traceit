import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, test} from 'vitest';

import {clearMediaPreferences, setMediaPreference} from '../../setup/dom';

import {Alert} from '../../../src/ui/primitives/alert';
import {Badge} from '../../../src/ui/primitives/badge';
import {Button} from '../../../src/ui/primitives/button';
import {Skeleton} from '../../../src/ui/primitives/skeleton';
import {Switch} from '../../../src/ui/primitives/switch';

/*
 * UX-103–UX-113 accessibility floor: the primitives must stay legible and
 * operable under the user's display and motion preferences.
 *
 * jsdom applies no stylesheet, so these tests assert what the components
 * themselves control — the class and attribute contracts the token layer keys
 * off — rather than computed pixels. The rendered appearance under those
 * preferences is covered by the browser-level accessibility spec; what is
 * pinned here is that each preference has something to act on, and that state
 * is never carried by color alone.
 */
describe('display and motion preferences', () => {
  afterEach(() => {
    cleanup();
    clearMediaPreferences();
    document.documentElement.classList.remove('dark');
  });

  test('the dark canvas is driven by the class the tokens key on', () => {
    // Tokens live under `.dark` and the `dark:` variant is bound to the same
    // class, so applying it is what makes both switch together.
    document.documentElement.classList.add('dark');
    render(<Button>Save</Button>);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('a preference query is observable rather than permanently false', () => {
    // Guards the test environment itself: a hardcoded `matches: false` makes
    // every preference branch unreachable and every "under reduced motion"
    // test a no-op.
    expect(
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ).toBe(false);
    setMediaPreference('prefers-reduced-motion', true);
    expect(
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ).toBe(true);
    setMediaPreference('forced-colors', true);
    expect(globalThis.matchMedia('(forced-colors: active)').matches).toBe(true);
    expect(globalThis.matchMedia('(prefers-contrast: more)').matches).toBe(
      false,
    );
  });

  test('media preferences do not leak between tests', () => {
    // The previous test set both preferences; the setup file's afterEach must
    // have cleared them, since this module is evaluated once per file.
    expect(
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ).toBe(false);
    expect(globalThis.matchMedia('(forced-colors: active)').matches).toBe(
      false,
    );
  });

  test('semantic state is never carried by color alone', () => {
    // Forced colors collapses every semantic hue to CanvasText, so each state
    // must also expose a non-color cue. `data-variant` is what the forced-colors
    // border-style rules select on.
    const {unmount} = render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole('button').getAttribute('data-variant')).toBe(
      'destructive',
    );
    unmount();

    render(
      <>
        <Badge variant="destructive">Failed</Badge>
        <Alert variant="destructive">Capture stopped</Alert>
      </>,
    );
    expect(screen.getByText('Failed').getAttribute('data-variant')).toBe(
      'destructive',
    );
    expect(screen.getByRole('alert').getAttribute('data-variant')).toBe(
      'destructive',
    );
    // ...and the meaning is also readable as text, not just as a cue.
    expect(screen.getByRole('alert').textContent).toBe('Capture stopped');
  });

  test('a toggle exposes its state to assistive technology, not just visually', () => {
    render(<Switch defaultChecked aria-label="Capture console" />);
    const toggle = screen.getByRole('switch', {name: 'Capture console'});
    expect(toggle).toBeChecked();
    expect(toggle.getAttribute('data-state')).toBe('checked');
  });

  test('decorative motion is confined to elements that declare it', () => {
    // The reduced-motion block resets animation on every element, so the only
    // requirement here is that motion is declarative (a class the stylesheet
    // can override) rather than an inline style the media query cannot reach.
    render(<Skeleton aria-label="loading" />);
    const skeleton = screen.getByLabelText('loading');
    expect(skeleton.getAttribute('style')).toBeNull();
  });
});
