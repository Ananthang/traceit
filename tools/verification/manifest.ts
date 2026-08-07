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

/**
 * Non-TypeScript files legitimately checked out under `src/` (HTML entry
 * points, generated CSS tokens, directory-scaffold README placeholders). They
 * ship in the package but carry no TypeScript statements/branches/functions
 * to instrument, so they are declared checkout assets rather than production
 * source. Source accounting still walks every file under `src/`; a new file
 * extension appearing there and matching none of these patterns is flagged
 * (`MISSING_PRODUCTION_SOURCE`) instead of silently going unaccounted-for.
 */
export const permittedNonSourceCheckoutAssets = Object.freeze([
  'src/**/*.html',
  'src/**/*.css',
  'src/**/*.md',
]);

export const requiredVitestProjects = Object.freeze([
  'unit',
  'protocol-contracts',
  'indexeddb',
  // Named distinctly from the Playwright `browser-lifecycle` project: the two
  // shared the same name while pointing at different directories
  // (`tests/browser` here vs `tests/browser_lifecycle` there), which read as
  // one suite from tooling output when they are unrelated.
  'browser-runtime',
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
  {
    // Depends on the coverage `unit` produces; kept immediately after it so
    // gate order documents that dependency instead of leaving it implicit.
    id: 'source-accounting',
    command: ['node', 'tools/verification/run_source_accounting.mjs'],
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

export const requiredEvidenceOutputs = Object.freeze([
  ...blockingGates.map(({id}) => `release/evidence/${id}.json`),
  'release/package_inventory.json',
]);

function duplicates(values: readonly string[]) {
  const seen = new Set<string>();
  const duplicateValues = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicateValues.add(value);
    seen.add(value);
  }
  return [...duplicateValues];
}

/**
 * Fail closed if any manifest-owned inventory stops being an exact unique set.
 * Source-pattern overlap is checked after expansion by source_accounting.mjs;
 * this guard catches duplicate declarations before any release artifact is
 * deleted or regenerated.
 */
export function validateVerificationManifest({
  sourcePatterns = productionSourceGlobs,
  exclusions = permittedNonProductionExclusions,
  vitestProjects = requiredVitestProjects,
  gates = blockingGates,
  evidenceOutputs = requiredEvidenceOutputs,
  nonSourceCheckoutAssets = permittedNonSourceCheckoutAssets,
} = {}) {
  const inventories = [
    ['production-source-pattern', [...sourcePatterns]],
    ['non-production-exclusion', [...exclusions]],
    ['vitest-project', [...vitestProjects]],
    ['gate-id', gates.map(({id}) => id)],
    ['evidence-path', [...evidenceOutputs]],
    ['non-source-checkout-asset', [...nonSourceCheckoutAssets]],
  ] as const;
  for (const [kind, values] of inventories) {
    const repeated = duplicates(values);
    if (repeated.length > 0) {
      throw new Error(
        `VERIFICATION_MANIFEST_DUPLICATE:${kind}:${repeated.join(',')}`,
      );
    }
  }

  const requiredGateEvidence = gates.map(
    ({id}) => `release/evidence/${id}.json`,
  );
  const evidenceSet = new Set(evidenceOutputs);
  const missingGateEvidence = requiredGateEvidence.filter(
    (path) => !evidenceSet.has(path),
  );
  if (missingGateEvidence.length > 0) {
    throw new Error(
      `VERIFICATION_MANIFEST_MISSING_GATE_EVIDENCE:${missingGateEvidence.join(',')}`,
    );
  }
  return true;
}

export const externalScannersAuthoritative = false;
