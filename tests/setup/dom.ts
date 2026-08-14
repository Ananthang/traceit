// Registers the jest-dom matchers for the unit layer, which is the only
// layer that renders components into a DOM.
import '@testing-library/jest-dom/vitest';

import {afterEach} from 'vitest';

// jsdom is missing several browser APIs that Radix UI / cmdk rely on at
// mount time (ResizeObserver, IntersectionObserver, pointer capture, etc).
// These are environment gaps, not product behavior, so we install minimal
// polyfills before any component renders.

/**
 * The observed callback is invoked once on `observe`. A constructor that
 * discards it means any component whose only sizing path runs through the
 * callback (ScrollArea thumb sizing, for one) never sizes at all, so tests
 * that appear to exercise that path silently assert against a component that
 * never left its initial state.
 */
class MockResizeObserver {
  readonly #callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.#callback = callback;
  }

  observe(target: Element): void {
    const rect = target.getBoundingClientRect();
    this.#callback(
      [
        {
          target,
          contentRect: rect,
          borderBoxSize: [{blockSize: rect.height, inlineSize: rect.width}],
          contentBoxSize: [{blockSize: rect.height, inlineSize: rect.width}],
          devicePixelContentBoxSize: [
            {blockSize: rect.height, inlineSize: rect.width},
          ],
        },
      ],
      this,
    );
  }

  unobserve(): void {}
  disconnect(): void {}
}

class MockIntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = '0px';
  readonly thresholds: readonly number[] = [0];

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

if (!('ResizeObserver' in globalThis)) {
  (globalThis as {ResizeObserver: unknown}).ResizeObserver = MockResizeObserver;
}

if (!('IntersectionObserver' in globalThis)) {
  (globalThis as {IntersectionObserver: unknown}).IntersectionObserver =
    MockIntersectionObserver;
}

const ElementProto = globalThis.Element?.prototype as
  | (HTMLElement & {
      hasPointerCapture?: unknown;
      setPointerCapture?: unknown;
      releasePointerCapture?: unknown;
      scrollIntoView?: unknown;
      scrollTo?: unknown;
      animate?: unknown;
      getAnimations?: unknown;
    })
  | undefined;

if (ElementProto) {
  if (typeof ElementProto.hasPointerCapture !== 'function') {
    ElementProto.hasPointerCapture = function hasPointerCapture(): boolean {
      return false;
    };
  }
  if (typeof ElementProto.setPointerCapture !== 'function') {
    ElementProto.setPointerCapture = function setPointerCapture(): void {};
  }
  if (typeof ElementProto.releasePointerCapture !== 'function') {
    ElementProto.releasePointerCapture =
      function releasePointerCapture(): void {};
  }
  if (typeof ElementProto.scrollIntoView !== 'function') {
    ElementProto.scrollIntoView = function scrollIntoView(): void {};
  }
  if (typeof ElementProto.scrollTo !== 'function') {
    ElementProto.scrollTo = function scrollTo(): void {};
  }
  // Without these a component reaching for the Web Animations API throws a
  // bare TypeError that gives no hint the cause is an environment gap.
  if (typeof ElementProto.animate !== 'function') {
    ElementProto.animate = function animate(): Animation {
      return {
        cancel() {},
        finish() {},
        play() {},
        pause() {},
        addEventListener() {},
        removeEventListener() {},
      } as unknown as Animation;
    };
  }
  if (typeof ElementProto.getAnimations !== 'function') {
    ElementProto.getAnimations = function getAnimations(): Animation[] {
      return [];
    };
  }
}

if (typeof document !== 'undefined' && !document.elementFromPoint) {
  document.elementFromPoint = (): Element | null => null;
}

/*
 * Media-query preferences are test-controllable.
 *
 * A `matches: false` stub makes every preference branch permanently
 * unreachable, so a test that claims to render "under forced colors" or
 * "with reduced motion" is really just rendering the default and asserting
 * nothing about the preference at all. `setMediaPreference` lets a test opt a
 * query into matching; `afterEach` clears the overrides so preferences never
 * leak between tests.
 */
const mediaPreferences = new Map<string, boolean>();
const mediaListeners = new Set<{
  query: string;
  listener: (event: MediaQueryListEvent) => void;
}>();

function queryMatches(query: string): boolean {
  for (const [fragment, value] of mediaPreferences) {
    if (query.includes(fragment)) return value;
  }
  return false;
}

export function setMediaPreference(fragment: string, matches: boolean): void {
  mediaPreferences.set(fragment, matches);
  for (const entry of mediaListeners) {
    if (entry.query.includes(fragment)) {
      entry.listener({
        matches,
        media: entry.query,
      } as MediaQueryListEvent);
    }
  }
}

export function clearMediaPreferences(): void {
  mediaPreferences.clear();
}

globalThis.matchMedia = function matchMedia(query: string): MediaQueryList {
  const list = {
    get matches() {
      return queryMatches(query);
    },
    media: query,
    onchange: null,
    addListener(listener: (event: MediaQueryListEvent) => void) {
      mediaListeners.add({query, listener});
    },
    removeListener(listener: (event: MediaQueryListEvent) => void) {
      for (const entry of mediaListeners) {
        if (entry.listener === listener) mediaListeners.delete(entry);
      }
    },
    addEventListener(
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) {
      mediaListeners.add({query, listener});
    },
    removeEventListener(
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) {
      for (const entry of mediaListeners) {
        if (entry.listener === listener) mediaListeners.delete(entry);
      }
    },
    dispatchEvent: () => false,
  };
  return list as unknown as MediaQueryList;
};

// This module is evaluated once per test FILE, not once per test, so anything
// mutable it installs would otherwise carry state from one test into the next.
afterEach(() => {
  clearMediaPreferences();
  mediaListeners.clear();
  document.documentElement.classList.remove('dark');
});
