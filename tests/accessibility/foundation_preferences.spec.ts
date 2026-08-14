import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';

/*
 * UX-103–UX-113 accessibility floor for the token/typography foundation.
 *
 * These run against the built Viewer surface, which is the only surface this
 * story ships. They cover what a jsdom test structurally cannot: real
 * stylesheet application, real font loading, real zoom, and the browser's own
 * forced-colors and reduced-motion emulation.
 */

test('the surface has no automated accessibility violations under a dark canvas', async ({
  page,
}) => {
  await page.goto('/viewer/');
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
  });
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations).toEqual([]);
});

test('the dark class and the dark: variant resolve against the same switch', async ({
  page,
}) => {
  await page.goto('/viewer/');

  const readCanvas = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-canvas')
        .trim()
        .toLowerCase(),
    );

  const light = await readCanvas();
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
  });
  const dark = await readCanvas();

  // If `@custom-variant dark` is missing, the token block still flips on the
  // class while every `dark:` utility waits on prefers-color-scheme instead.
  expect(light).toBe('#f7f8fa');
  expect(dark).toBe('#15171a');
});

test('the dark canvas does not depend on the OS colour-scheme preference', async ({
  page,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.goto('/viewer/');
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
  });

  const canvas = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue('--color-canvas')
      .trim()
      .toLowerCase(),
  );
  expect(canvas).toBe('#15171a');
});

test('reduced motion collapses animation and transition durations', async ({
  page,
}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/viewer/');

  const durations = await page.evaluate(() => {
    const probe = document.createElement('div');
    // A utility-style class rule is (0,1,0); the reduced-motion block's `*`
    // selector is (0,0,0), so without !important the preference loses.
    const style = document.createElement('style');
    style.textContent =
      '.motion-probe{animation-duration:5s;transition-duration:5s;animation-delay:3s;transition-delay:3s;}';
    document.head.append(style);
    probe.className = 'motion-probe';
    document.body.append(probe);
    const computed = getComputedStyle(probe);
    const read = {
      animationDuration: computed.animationDuration,
      transitionDuration: computed.transitionDuration,
      animationDelay: computed.animationDelay,
      transitionDelay: computed.transitionDelay,
    };
    probe.remove();
    style.remove();
    return read;
  });

  for (const value of Object.values(durations)) {
    const seconds = Number.parseFloat(value);
    expect(seconds).toBeLessThan(0.05);
  }
});

test('forced colors keeps the surface legible and maps to system colours', async ({
  page,
}) => {
  await page.emulateMedia({forcedColors: 'active'});
  await page.goto('/viewer/');

  const canvas = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue('--color-canvas')
      .trim(),
  );
  // Under forced colors the token must resolve to a system colour keyword
  // rather than the brand hex it carries otherwise.
  expect(canvas.startsWith('#')).toBe(false);

  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations).toEqual([]);
});

test('the surface remains usable at 200% zoom without horizontal scrolling', async ({
  page,
}) => {
  // WCAG 2.2 AA 1.4.10: at 200% the content must reflow rather than force a
  // second scroll axis. Halving the viewport is the standard equivalent.
  await page.setViewportSize({width: 640, height: 512});
  await page.goto('/viewer/');

  const overflows = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  );
  expect(overflows).toBe(false);
});

test('a failed bundled font load does not change control or line-box geometry', async ({
  page,
}) => {
  await page.goto('/viewer/');
  await page.evaluate(() => document.fonts.ready);

  const measure = () =>
    page.evaluate(() => {
      const heading = document.querySelector('h1');
      const paragraph = document.querySelector('p');
      return {
        headingHeight: heading?.getBoundingClientRect().height ?? 0,
        paragraphHeight: paragraph?.getBoundingClientRect().height ?? 0,
      };
    });

  const withFont = await measure();
  expect(withFont.headingHeight).toBeGreaterThan(0);

  // Reload with the bundled faces blocked so the fallback stack renders.
  await page.route('**/*.woff2', (route) => route.abort());
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  const withoutFont = await measure();

  // `font-size-adjust` holds x-height across the two stacks, so the line boxes
  // must not shift. A generic aspect value (or none) shows up here as a
  // measurable jump.
  expect(
    Math.abs(withoutFont.headingHeight - withFont.headingHeight),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(withoutFont.paragraphHeight - withFont.paragraphHeight),
  ).toBeLessThanOrEqual(1);
});
