import {readdir, readFile, stat} from 'node:fs/promises';
import {extname, join, relative} from 'node:path';

import {describe, expect, test} from 'vitest';

const scanRoots = ['src'];
const sourceExtensions = new Set(['.ts', '.tsx', '.css']);
// The generated token file is the canonical owner of color/spacing/radius
// literals; every other source file must reach values through CSS variables.
const literalOwners = new Set(['src/ui/tokens/generated/tokens.css']);
// Files that intentionally own fixed geometry (e.g. a fixed-width control bar)
// that the token scale cannot express yet.
const geometryOwners = new Set(['src/ui/components/recorder_control_bar.tsx']);

const hexPattern = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/gu;
const remotePattern = /\bhttps?:\/\/[^'")\s]+/u;

/*
 * A hex-only scan cannot see most of the ways a color actually drifts into a
 * Tailwind codebase, so it passed while `bg-black/50`, `text-white`, and
 * `bg-white` shipped in the primitives. These patterns close that gap:
 *
 *  - functional color notations, which carry no `#`
 *  - Tailwind's built-in named color utilities (white/black and the full
 *    numbered palette), which resolve to Tailwind's own values rather than a
 *    Tracet token
 *  - arbitrary color values in bracket syntax, e.g. `bg-[#fff]` / `text-[rgb(...)]`
 */
const functionalColorPattern = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gu;
const namedColorUtilityPattern =
  /(?<![\w-])(?:bg|text|border|fill|stroke|ring|outline|from|via|to|shadow|accent|caret|decoration|divide|placeholder)-(?:white|black|slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?(?:\/\d{1,3})?(?![\w-])/gu;
const arbitraryColorPattern =
  /(?<![\w-])(?:bg|text|border|fill|stroke|ring|outline|shadow|accent|caret|decoration|divide|placeholder)-\[(?:#|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\()/gu;

// Spacing and radius must come from the utility scale or a declared token, not
// a hardcoded pixel/rem value in bracket syntax. `[inherit]`, `[3px]` ring
// widths and percentage transforms are not on the 4px grid question, so only
// the geometry-bearing utilities are scanned.
const arbitraryGeometryPattern =
  /(?<![\w-])(?:[wh]|size|min-[wh]|max-[wh]|p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?|rounded(?:-[a-z]+)?|inset|top|right|bottom|left|basis)-\[(-?\d*\.?\d+(?:px|rem|em))\]/gu;

async function* walk(directory: string): AsyncGenerator<string> {
  const entries = await readdir(directory, {withFileTypes: true});
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (sourceExtensions.has(extname(entry.name))) yield path;
  }
}

/** Strip line/block comments so prose examples are not scanned as code. */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/^\s*\/\/.*$/gmu, '')
    .replace(/^\s*\*.*$/gmu, '');
}

async function collectSourceFiles(): Promise<Array<[string, string]>> {
  const collected: Array<[string, string]> = [];
  for (const root of scanRoots) {
    try {
      await stat(root);
    } catch {
      continue;
    }
    for await (const file of walk(root)) {
      const rel = relative('.', file);
      collected.push([rel, await readFile(file, 'utf8')]);
    }
  }
  return collected;
}

describe('UX-DR1 anti-drift: tokens are the only literal source', () => {
  test('no raw color literal appears outside the token owner', async () => {
    const findings: string[] = [];
    for (const [rel, raw] of await collectSourceFiles()) {
      if (literalOwners.has(rel)) continue;
      const text = withoutComments(raw);
      for (const pattern of [
        hexPattern,
        functionalColorPattern,
        namedColorUtilityPattern,
        arbitraryColorPattern,
      ]) {
        for (const match of text.matchAll(pattern)) {
          findings.push(`${rel}: ${match[0]}`);
        }
      }
    }
    expect(findings, `Found color drift:\n${findings.join('\n')}`).toEqual([]);
  });

  test('no hardcoded spacing or radius value appears outside the token owner', async () => {
    const findings: string[] = [];
    for (const [rel, raw] of await collectSourceFiles()) {
      if (literalOwners.has(rel) || geometryOwners.has(rel)) continue;
      for (const match of withoutComments(raw).matchAll(
        arbitraryGeometryPattern,
      )) {
        findings.push(`${rel}: ${match[0]}`);
      }
    }
    expect(findings, `Found geometry drift:\n${findings.join('\n')}`).toEqual([]);
  });

  test('no runtime remote asset is referenced', async () => {
    const findings: string[] = [];
    for (const [rel, text] of await collectSourceFiles()) {
      if (!remotePattern.test(text)) continue;
      // Documentation URLs in docstrings are acceptable; only a runtime
      // remote-asset reference in a CSS import or JSX attribute is drift.
      if (
        /@import\s+['"]https?:\/\//u.test(text) ||
        /src\s*=\s*['"]https?:\/\//u.test(text) ||
        /url\(\s*['"]?https?:\/\//u.test(text)
      ) {
        findings.push(rel);
      }
    }
    expect(findings, `Found remote asset drift:\n${findings.join('\n')}`).toEqual([]);
  });

  test('the scan detects the literal forms it is meant to reject', () => {
    // A drift scan that cannot fail is not a gate. Pin each pattern against a
    // sample of the exact syntax that previously slipped through.
    const samples = [
      ['#f0f2f5', hexPattern],
      ['rgba(0, 0, 0, 0.5)', functionalColorPattern],
      ['bg-black/50', namedColorUtilityPattern],
      ['text-white', namedColorUtilityPattern],
      ['bg-white', namedColorUtilityPattern],
      ['border-red-500', namedColorUtilityPattern],
      ['bg-[#fff]', arbitraryColorPattern],
      ['rounded-[4px]', arbitraryGeometryPattern],
      ['h-[300px]', arbitraryGeometryPattern],
      ['w-[400px]', arbitraryGeometryPattern],
    ] as const;
    for (const [sample, pattern] of samples) {
      pattern.lastIndex = 0;
      expect(pattern.test(sample), `${sample} must be rejected`).toBe(true);
      pattern.lastIndex = 0;
    }

    // ...and does not reject legitimate token-driven syntax.
    const allowed = [
      'bg-primary',
      'text-destructive-foreground',
      'bg-scrim',
      'rounded-md',
      'h-(--geometry-control-height)',
      'rounded-[inherit]',
      'focus-visible:ring-[3px]',
    ];
    for (const sample of allowed) {
      for (const pattern of [
        hexPattern,
        functionalColorPattern,
        namedColorUtilityPattern,
        arbitraryColorPattern,
        arbitraryGeometryPattern,
      ]) {
        pattern.lastIndex = 0;
        expect(pattern.test(sample), `${sample} must be allowed`).toBe(false);
        pattern.lastIndex = 0;
      }
    }
  });
});
