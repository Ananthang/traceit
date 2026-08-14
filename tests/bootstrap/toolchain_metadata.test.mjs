import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const EXPECTED_DEPENDENCIES = {
  '@fontsource-variable/inter': '5.3.0',
  '@fontsource-variable/jetbrains-mono': '5.3.0',
  'class-variance-authority': '0.7.1',
  clsx: '2.1.1',
  cmdk: '1.1.1',
  dexie: '4.4.4',
  'lucide-react': '1.27.0',
  'radix-ui': '1.6.7',
  react: '19.2.8',
  'react-dom': '19.2.8',
  'tailwind-merge': '3.6.0',
  zod: '4.4.3',
  zustand: '5.0.14',
};

const EXPECTED_DEV_DEPENDENCIES = {
  '@axe-core/playwright': '4.12.1',
  '@playwright/test': '1.62.1',
  '@tailwindcss/vite': '4.3.3',
  '@testing-library/jest-dom': '6.9.1',
  '@testing-library/dom': '10.4.1',
  '@testing-library/react': '16.3.2',
  '@testing-library/user-event': '14.6.1',
  '@types/chrome': '0.2.2',
  '@types/jsdom': '27.0.0',
  '@types/node': '24.13.3',
  '@types/react': '19.2.17',
  '@types/react-dom': '19.2.3',
  '@vitejs/plugin-react': '6.0.4',
  '@vitest/coverage-v8': '4.1.10',
  '@typescript-eslint/eslint-plugin': '8.65.0',
  '@typescript-eslint/parser': '8.65.0',
  eslint: '10.8.0',
  'fake-indexeddb': '6.2.5',
  jsdom: '27.1.0',
  prettier: '3.9.6',
  'playwright-core': '1.62.1',
  tailwindcss: '4.3.3',
  'tw-animate-css': '1.4.0',
  typescript: '5.9.3',
  vite: '8.1.5',
  vitest: '4.1.10',
};

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

test('AC-1 pins the complete Architecture Spine toolchain', async () => {
  const packageJson = await readJson('package.json');
  assert.equal(packageJson.packageManager, 'yarn@4.17.1');
  // The patch range lets a 24.18.x security release land without a
  // coordinated edit across five files; .node-version stays concrete because
  // it is an install target, not a constraint.
  assert.equal(packageJson.engines.node, '24.18.x');
  assert.equal(packageJson.engines.yarn, '4.17.1');
  assert.deepEqual(packageJson.dependencies, EXPECTED_DEPENDENCIES);
  assert.deepEqual(packageJson.devDependencies, EXPECTED_DEV_DEPENDENCIES);
  assert.equal(await readFile('.node-version', 'utf8'), '24.18.0\n');
  assert.equal(await readFile('.nvmrc', 'utf8'), '24.18.0\n');
  assert.match(
    await readFile('.yarnrc.yml', 'utf8'),
    /nodeLinker: node-modules/u,
  );
});

test('AC-1 enables every strict compiler floor option', async () => {
  const tsconfig = await readJson('tsconfig.json');
  const options = tsconfig.compilerOptions;
  for (const key of [
    'strict',
    'noImplicitAny',
    'noUncheckedIndexedAccess',
    'exactOptionalPropertyTypes',
    'noFallthroughCasesInSwitch',
    'noImplicitOverride',
  ]) {
    assert.equal(options[key], true, `${key} must fail closed`);
  }
});

test('AC-1 records Phase 0 capability facts without unsupported claims', async () => {
  const result = await readJson('release/phase_0_capability_result.json');
  assert.match(result.minimum_chrome_version.value, /^\d+$/u);
  assert.equal(result.minimum_chrome_version.status, 'provisional');
  assert.deepEqual(result.permissions.maximum_audited_set, [
    'storage',
    'offscreen',
    'activeTab',
    'scripting',
    'tabCapture',
  ]);
  assert.equal(result.benchmark_inputs.duration_minutes, 60);
  assert.equal(result.benchmark_inputs.storage_limit_gibibytes, 2);
  assert.equal(result.benchmark_inputs.status, 'not-run');
  assert.equal(result.release_claim_authorized, false);
});
