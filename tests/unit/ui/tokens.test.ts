import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';

import {beforeAll, describe, expect, test} from 'vitest';

const designPath = resolve(
  '_bmad-output/planning-artifacts/ux-designs/ux-traceit-2026-07-29/DESIGN.md',
);
const tokensPath = resolve('src/ui/tokens/generated/tokens.css');

async function readDesignFrontmatter(): Promise<string> {
  const text = await readFile(designPath, 'utf8');
  const start = text.indexOf('---\n');
  const end = text.indexOf('\n---', start + 4);
  if (start === -1 || end === -1)
    throw new Error('DESIGN.md frontmatter not found');
  return text.slice(start + 4, end);
}

/** Parse the flat `colors:` block of the DESIGN.md frontmatter into a map. */
function parseDesignColors(frontmatter: string): Record<string, string> {
  const colorsStart = frontmatter.indexOf('\ncolors:');
  const colorsEnd = frontmatter.indexOf('\ntypography:', colorsStart);
  // Unchecked `indexOf` results are how a parity test quietly stops testing:
  // renaming or reordering either key yields an empty block, an empty map, and
  // a loop that makes zero assertions while still reporting green.
  if (colorsStart === -1)
    throw new Error('DESIGN.md frontmatter has no `colors:` block');
  if (colorsEnd === -1)
    throw new Error('DESIGN.md frontmatter has no `typography:` block');
  const block = frontmatter.slice(colorsStart, colorsEnd);
  const colors: Record<string, string> = {};
  for (const line of block.split('\n')) {
    const match = /^\s+([A-Za-z0-9-]+):\s*'#?([0-9A-Fa-f]+)'\s*$/u.exec(line);
    if (match !== null)
      colors[match[1] ?? ''] = `#${(match[2] ?? '').toLowerCase()}`;
  }
  if (Object.keys(colors).length === 0)
    throw new Error('DESIGN.md `colors:` block parsed to zero entries');
  return colors;
}

/** Drop CSS comments so prose that merely mentions a declaration or selector
 * cannot satisfy — or defeat — an assertion about the real stylesheet. */
function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//gu, '');
}

function extractBlock(source: string, open: string, close: string): string {
  const start = source.indexOf(open);
  if (start === -1) return '';
  const end = source.indexOf(close, start + open.length);
  return end === -1 ? source.slice(start) : source.slice(start, end);
}

describe('UX-DR1 design token foundation', () => {
  let css: string;
  let designColors: Record<string, string>;

  beforeAll(async () => {
    css = withoutComments(await readFile(tokensPath, 'utf8'));
    designColors = parseDesignColors(await readDesignFrontmatter());
  });

  test('every DESIGN.md light/dark color is a CSS variable', () => {
    const cssLower = css.toLowerCase();
    const dark = extractBlock(cssLower, '.dark {', '}');
    for (const [name, value] of Object.entries(designColors)) {
      const cssVar = name.endsWith('-light')
        ? `--color-${name.slice(0, -6)}`
        : name.endsWith('-dark')
          ? `--color-${name.slice(0, -5)}`
          : `--color-${name}`;
      const declaration = `${cssVar}: ${value}`;
      if (name.endsWith('-dark')) {
        expect(
          dark.includes(declaration),
          `${declaration} missing from .dark block`,
        ).toBe(true);
      } else {
        expect(
          cssLower.includes(declaration),
          `${declaration} missing from tokens.css`,
        ).toBe(true);
      }
    }
  });

  test('the 4px spacing scale is declared without colliding with Tailwind steps', () => {
    for (const [scale, px] of [
      ['1', '4px'],
      ['2', '8px'],
      ['3', '12px'],
      ['4', '16px'],
      ['5', '24px'],
      ['6', '32px'],
      ['7', '48px'],
    ] as const) {
      expect(css, `spacing ${scale}=${px} missing`).toContain(
        `--space-${scale}: ${px};`,
      );
    }
    // Declaring these as Tailwind's own `--spacing-<n>` theme keys overrides
    // individual steps of the stock scale (5/6/7 ship as 20/24/28px), silently
    // resizing every un-normalized utility that uses them.
    expect(
      css,
      'the approved scale must not override Tailwind spacing steps',
    ).not.toMatch(/--spacing-\d+:/u);
  });

  test('the approved radii are declared', () => {
    const theme = extractBlock(css, '@theme', '}');
    expect(theme).toContain('--radius-sm: 6px;');
    expect(theme).toContain('--radius-md: 8px;');
    // Undeclared radius keys fall through to Tailwind's defaults, so any radius
    // the primitives actually use has to be declared here to stay approved.
    expect(theme).toContain('--radius-lg: 8px;');
    expect(theme).toContain('--radius-full: 9999px;');
  });

  test('component geometry tokens are declared', () => {
    const root = extractBlock(css, ':root {', '}');
    expect(root).toContain('--geometry-control-height: 36px;');
    expect(root).toContain('--geometry-control-primary-height: 40px;');
    expect(root).toContain('--geometry-toolbar-height: 56px;');
    expect(root).toContain('--geometry-table-row-height: 44px;');
    expect(root).toContain('--geometry-popup-width: 360px;');
    expect(root).toContain('--geometry-hud-height: 48px;');
    expect(root).toContain('--geometry-hud-width-min: 220px;');
    expect(root).toContain('--geometry-hud-width-max: 360px;');
    expect(root).toContain('--geometry-inspector-width: 400px;');
    expect(root).toContain('--geometry-sidebar-width: 240px;');
    expect(root).toContain('--geometry-sidebar-width-collapsed: 56px;');
    expect(root).toContain('--focus-width: 2px;');
  });

  test('bundled local fonts are the only font source and carry geometry-stable fallbacks', () => {
    const flat = css.replace(/\s+/gu, ' ');
    expect(css).toContain("@import '@fontsource-variable/inter/wght.css';");
    expect(css).toContain(
      "@import '@fontsource-variable/jetbrains-mono/wght.css';",
    );
    expect(css).not.toMatch(/https?:\/\//u);
    expect(flat).toContain(
      "'Inter Variable', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    );
    expect(flat).toContain(
      "'JetBrains Mono Variable', SFMono-Regular, Consolas, monospace",
    );
    // A generic aspect value rescales all text instead of holding x-height:
    // the number must be the bundled face's own x-height/em ratio.
    expect(css).toContain('--font-ui-aspect: 0.546;');
    expect(css).toContain('--font-data-aspect: 0.53;');
    expect(css).toContain('font-size-adjust: var(--font-ui-aspect);');
    expect(css).toContain('font-size-adjust: var(--font-data-aspect);');
  });

  test('the type scale is limited to 12/14/16/20/24/32px', () => {
    const theme = extractBlock(css, '@theme', '}');
    for (const size of ['12', '14', '16', '20', '24', '32'] as const) {
      expect(theme, `text size ${size}px missing`).toContain(
        `--text-${size}: ${size}px;`,
      );
    }
  });

  test('data typography uses tabular numerals', () => {
    expect(css).toMatch(/font-variant-numeric:\s*tabular-nums/u);
  });

  test('forced-colors system mappings are declared', () => {
    const forced = extractBlock(
      css,
      '@media (forced-colors: active)',
      '@media',
    );
    expect(forced.length, 'forced-colors media block missing').toBeGreaterThan(
      0,
    );
    expect(forced).toContain('CanvasText');
    expect(forced).toContain('ButtonFace');
    expect(forced).toContain('Highlight');
    expect(forced).toContain('GrayText');
    expect(forced).toContain('LinkText');
    expect(forced).toContain('ButtonText');
    // Non-color state cues must key on an attribute the primitives emit.
    // `data-state` is Radix's own, and its vocabulary never contains a semantic
    // variant name, so those selectors could never match anything.
    expect(forced).toMatch(/\[data-variant='destructive'\]/u);
    expect(forced).toMatch(/\[data-variant='recording'\]/u);
    expect(forced).not.toMatch(
      /\[data-state='(?:recording|destructive|danger|warning|degraded)'\]/u,
    );
  });

  test('the dark palette and Tailwind dark: utilities share one switch', () => {
    // Without an explicit custom-variant, Tailwind's `dark:` variant is a
    // prefers-color-scheme media query while the token block is class-scoped:
    // the utilities and the values they modify then flip on different signals.
    expect(css).toMatch(
      /@custom-variant\s+dark\s*\(&:where\(\.dark, \.dark \*\)\)/u,
    );
    expect(css).toContain('.dark {');
  });

  test('the root font size is not overridden by the body type role', () => {
    const root = extractBlock(css, ':root {', '}');
    // Tailwind's spacing, type, and size scales are all rem-based, so setting
    // the root font-size to the 14px body role rescales every one of them —
    // `h-9` would render 31.5px against a declared 36px control height.
    expect(root).not.toMatch(/^\s*font-size:/mu);
    expect(css).toMatch(/body\s*\{[^}]*font-size:\s*var\(--type-body-size\)/u);
  });

  test('the reduced-motion block can actually override utility classes', () => {
    const reduced = extractBlock(
      css,
      '@media (prefers-reduced-motion: reduce)',
      '\n}\n',
    );
    expect(reduced.length, 'reduced-motion block missing').toBeGreaterThan(0);
    // The `*` selector is (0,0,0) specificity and loses to every Tailwind
    // duration/animation class without `!important`.
    for (const property of [
      'animation-duration',
      'animation-delay',
      'transition-duration',
      'transition-delay',
      'scroll-behavior',
    ]) {
      expect(reduced, `${property} must be reset`).toContain(property);
      expect(
        new RegExp(`${property}:[^;]*!important`, 'u').test(reduced),
        `${property} must be !important to beat utility classes`,
      ).toBe(true);
    }
  });
});
