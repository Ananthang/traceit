export const productionSourceGlobs = Object.freeze([
  'src/**/*.ts',
  'src/**/*.tsx',
]);

export const permittedNonProductionExclusions = Object.freeze([
  'tests/**',
  'tools/verification/**',
  'vite.*.config.ts',
  'vitest.config.ts',
  'playwright.config.ts',
]);

export const requiredVitestProjects = Object.freeze([
  'unit',
  'protocol-contracts',
  'indexeddb',
  'browser-lifecycle',
  'fixture-build',
]);

export const blockingGates = Object.freeze([
  {
    id: 'immutable-install',
    command: ['corepack', 'yarn@4.17.1', 'install', '--immutable'],
  },
  {
    id: 'lint',
    command: ['node', 'tools/verification/run_lint.mjs'],
  },
  {
    id: 'format',
    command: ['node', 'node_modules/prettier/bin/prettier.cjs', '--check', '.'],
  },
  {
    id: 'typecheck',
    command: ['node', 'node_modules/typescript/bin/tsc', '--noEmit'],
  },
  {
    id: 'unit',
    command: ['node', 'node_modules/vitest/vitest.mjs', 'run', '--coverage'],
  },
  {id: 'build', command: ['node', 'tools/build/run_build.mjs']},
  {
    id: 'bootstrap-contracts',
    command: ['node', 'tools/verification/run_bootstrap_tests.mjs'],
  },
  {
    id: 'browser',
    command: ['node', 'node_modules/@playwright/test/cli.js', 'test'],
  },
  {
    id: 'package-local-assets',
    command: ['node', 'tools/verification/package_scan.mjs'],
  },
]);

export const requiredEvidenceOutputs = Object.freeze(
  blockingGates.map(({id}) => `release/evidence/${id}.json`),
);

export const externalScannersAuthoritative = false;
