import assert from 'node:assert/strict';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';

import {
  productionSourceGlobs,
  requiredVitestProjects,
} from '../../tools/verification/manifest.ts';

function runBoundaries(root) {
  return spawnSync(
    process.execPath,
    ['tools/verification/boundaries.mjs', '--root', root],
    {encoding: 'utf8'},
  );
}

async function withFixture(files, run) {
  const directory = await mkdtemp(join(tmpdir(), 'tracet-boundaries-'));
  try {
    for (const [relativePath, contents] of Object.entries(files)) {
      const target = join(directory, relativePath);
      await mkdir(join(target, '..'), {recursive: true});
      await writeFile(target, contents);
    }
    return await run(directory);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
}

test('AC-3 accepts the production graph and rejects every AD-1 negative fixture', () => {
  const valid = runBoundaries('src');
  assert.equal(valid.status, 0, valid.stderr);

  const invalid = runBoundaries('tests/fixtures/boundaries');
  assert.equal(invalid.status, 1);
  for (const code of [
    'DOMAIN_BOUNDARY',
    'INFRASTRUCTURE_BOUNDARY',
    'SIBLING_SURFACE_BOUNDARY',
    'REMOTE_IMPORT',
    'FORBIDDEN_CODE',
    'PROTOCOL_BOUNDARY',
    'PROTOCOL_INTERNAL_BOUNDARY',
    'RAW_MESSAGING',
    'CHROME_STORAGE_AUTHORITY_BOUNDARY',
    'COMPETING_ENVELOPE',
    'LAYER_GLOBAL_BOUNDARY',
  ]) {
    assert.match(invalid.stderr, new RegExp(code, 'u'));
  }
  for (const detail of [
    'declares a competing envelope definition',
    'redeclares a protocol catalog constant',
    'hand-builds a raw protocol envelope literal',
    'references the MessageEvent browser type',
    'references the Window browser type',
  ]) {
    assert.ok(
      invalid.stderr.includes(detail),
      `expected "${detail}" in:\n${invalid.stderr}`,
    );
  }
});

test('AC-3 rejects the framework, adapter and DOM reach the criterion names', async () => {
  const result = await withFixture(
    {
      'domain/session/leaky.ts': [
        "import {create} from 'zustand';",
        "import React from 'react';",
        "import Dexie from 'dexie';",
        'export const store = create(() => ({}));',
        'export const id = chrome.runtime.id;',
        'export const title = document.title;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(result.status, 1, 'domain reaching UI/adapters must fail');
  for (const expected of [
    'domain imports zustand',
    'domain imports react',
    'domain imports dexie',
    'domain references the chrome global',
    'domain references the document global',
  ]) {
    assert.ok(
      result.stderr.includes(expected),
      `expected "${expected}" in:\n${result.stderr}`,
    );
  }
});

test('AC-3 does not flag prose comments or string literals', async () => {
  const result = await withFixture(
    {
      'domain/prose.ts': [
        '// any surface may read this marker; treat it as evidence.',
        '/* as above, any of this is ordinary prose */',
        "export const label = 'Save as draft';",
        'export const note = "any value at all";',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    0,
    `comments and strings must not trip the gate:\n${result.stderr}`,
  );
});

test('AC-3 reports a line number for every forbidden-code finding', async () => {
  const result = await withFixture(
    {
      'domain/bad.ts': [
        'export const a = 1;',
        'export const b = eval("2");',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(result.status, 1);
  assert.match(result.stderr, /bad\.ts:2: eval/u);
});

test('AC-3 fails closed on a missing or omitted scan root', () => {
  const missing = runBoundaries('does/not/exist');
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /BOUNDARY_ROOT_MISSING/u);

  const omitted = spawnSync(
    process.execPath,
    ['tools/verification/boundaries.mjs', '--root'],
    {encoding: 'utf8'},
  );
  assert.equal(omitted.status, 2, 'a dropped --root argument must not pass');
  assert.match(omitted.stderr, /BOUNDARY_USAGE/u);
});

test('AC-4 collects tests for every required Vitest layer', () => {
  const listed = spawnSync(
    process.execPath,
    ['node_modules/vitest/vitest.mjs', 'list', '--json'],
    {encoding: 'utf8'},
  );
  assert.equal(listed.status, 0, listed.stderr);
  const collected = JSON.parse(listed.stdout);
  const projects = new Set(collected.map((entry) => entry.projectName));
  for (const layer of requiredVitestProjects) {
    assert.ok(
      projects.has(layer),
      `layer "${layer}" collected no tests; saw ${[...projects].join(', ')}`,
    );
  }
});

test('AC-4 enforces coverage per production path, not just globally', async () => {
  const {default: config} = await import('../../vitest.config.ts');
  const coverage = config.test.coverage;
  assert.equal(
    coverage.thresholds.perFile,
    true,
    'perFile makes the threshold per-path',
  );
  for (const metric of ['statements', 'branches', 'functions', 'lines']) {
    assert.equal(coverage.thresholds[metric], 100);
  }
  assert.deepEqual([...coverage.include], [...productionSourceGlobs]);
});

test('AC-4 names every required Playwright project', async () => {
  const {default: config} = await import('../../playwright.config.ts');
  const projects = new Set(config.projects.map(({name}) => name));
  for (const project of [
    'e2e',
    'accessibility',
    'performance',
    'browser-lifecycle',
    'fixture-build',
  ]) {
    assert.ok(projects.has(project), `${project} must be a Playwright project`);
  }
});

/*
 * AD-18 directory-ownership rules and the parser guarantees they depend on.
 *
 * The rules below are only as strong as `stripCommentsAndStrings` and the
 * specifier scan that feed them, so each regression that made the gate silently
 * permissive (or silently noisy) is pinned here.
 */

test('AD-18 confines primitive infrastructure and the icon catalog to their directories', async () => {
  const result = await withFixture(
    {
      'ui/primitives/button.tsx': [
        "import {Slot} from 'radix-ui';",
        "import {cva} from 'class-variance-authority';",
        'export const ok = [Slot, cva];',
      ].join('\n'),
      'ui/icons/index.ts': [
        "import {XIcon} from 'lucide-react';",
        'export const ok = XIcon;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    0,
    `the owning directories must be allowed:\n${result.stderr}`,
  );
});

test('AD-18 rules apply to directories outside the bare-import allowlist', async () => {
  // Regression: both directory checks used to sit behind an early return taken
  // whenever the importer's top-level directory was absent from
  // `allowedBareImports`, so `mkdir src/shared` defeated the whole rule.
  const result = await withFixture(
    {
      'shared/evil.ts': [
        "import {Command} from 'cmdk';",
        "import {XIcon} from 'lucide-react';",
        "import * as Dialog from '@radix-ui/react-dialog';",
        'export const leak = [Command, XIcon, Dialog];',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    1,
    `an unlisted directory must not bypass AD-18:\n${result.stderr}`,
  );
  assert.match(result.stderr, /PRIMITIVE_INFRA_BOUNDARY.*cmdk/u);
  assert.match(
    result.stderr,
    /PRIMITIVE_INFRA_BOUNDARY.*@radix-ui\/react-dialog/u,
  );
  assert.match(result.stderr, /ICON_CATALOG_BOUNDARY.*lucide-react/u);
});

test('AD-18 matches deep imports on the resolved package name', async () => {
  const result = await withFixture(
    {
      'app/popup/surface.ts': [
        "import {clsx} from 'clsx/lite';",
        'export const ok = clsx;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(result.status, 1);
  assert.match(result.stderr, /PRIMITIVE_INFRA_BOUNDARY.*clsx\/lite/u);
});

test('AD-18 inspects CommonJS require specifiers', async () => {
  const result = await withFixture(
    {
      'app/popup/legacy.ts': [
        "const icons = require('lucide-react');",
        'export const ok = icons;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    1,
    `require() must be inspected:\n${result.stderr}`,
  );
  assert.match(result.stderr, /ICON_CATALOG_BOUNDARY.*lucide-react/u);
});

test('a module declaration without a semicolon does not blank the code after it', async () => {
  // Regression: the import-blanking pattern terminated on `;`, so an import
  // written without one swallowed every statement up to the next semicolon
  // anywhere in the file, hiding real violations from every check that reads
  // the stripped output.
  const result = await withFixture(
    {
      'domain/no_semi.ts': [
        "import {helper} from './helper'",
        'export const leaked = window.location.href;',
      ].join('\n'),
      'domain/helper.ts': 'export const helper = 1;',
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    1,
    `code after a semicolon-less import must still be inspected:\n${result.stderr}`,
  );
  assert.match(result.stderr, /LAYER_GLOBAL_BOUNDARY/u);
});

test('import and export renames are not read as type assertions', async () => {
  const result = await withFixture(
    {
      'domain/renames.ts': [
        'import {',
        '  helper as renamedHelper,',
        "} from './helper'",
        "export {other as alias} from './helper';",
        'export const value = renamedHelper;',
      ].join('\n'),
      'domain/helper.ts': [
        'export const helper = 1;',
        'export const other = 2;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    0,
    `an \`as\` rename is not a type assertion:\n${result.stderr}`,
  );
});

test('commented-out and quoted specifiers are not treated as imports', async () => {
  const result = await withFixture(
    {
      'app/popup/prose.ts': [
        "// import {XIcon} from 'lucide-react';",
        "/* import {Command} from 'cmdk'; */",
        'export const query = "select * from \'sessions\'";',
        "export const note = 'imported from lucide-react by hand';",
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );

  assert.equal(
    result.status,
    0,
    `dead comments and string bodies must not register as imports:\n${result.stderr}`,
  );
});

test('an @/ aliased import is layer-checked, not read as a bare package', async () => {
  // tsconfig and every vite config map `@/*` onto `src/*` so unmodified shadcn
  // CLI output resolves. If the gate does not share that mapping, `@/lib/utils`
  // is read as a package named `@/lib` and reported as a layer violation, while
  // real aliased edges never enter the dependency graph at all.
  const clean = await withFixture(
    {
      'ui/primitives/cn.ts': 'export const cn = (x: string) => x;',
      'ui/primitives/button.tsx': [
        "import {cn} from '@/lib/utils';",
        'export const ok = cn;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );
  assert.equal(
    clean.status,
    0,
    `an aliased import must not be reported as a bare package:\n${clean.stderr}`,
  );

  // ...and the alias must not become a way to cross a layer boundary unseen.
  const crossing = await withFixture(
    {
      'infrastructure/chrome/adapter.ts': 'export const adapter = 1;',
      'domain/session/leaky.ts': [
        "import {adapter} from '@/infrastructure/chrome/adapter';",
        'export const value = adapter;',
      ].join('\n'),
    },
    (directory) => runBoundaries(directory),
  );
  assert.equal(
    crossing.status,
    1,
    `an aliased cross-layer import must still be caught:\n${crossing.stderr}`,
  );
  assert.match(crossing.stderr, /DOMAIN_BOUNDARY|LAYER_IMPORT_BOUNDARY/u);
});
