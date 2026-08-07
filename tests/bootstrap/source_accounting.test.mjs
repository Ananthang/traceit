import assert from 'node:assert/strict';
import test from 'node:test';

import {accountSources} from '../../tools/verification/source_accounting.mjs';

test('AD-20 source accounting accepts an exact, fully-covered production set', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test('AD-20 rejects a checkout source the manifest did not declare', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts', 'src/undeclared.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(result.ok, false);
  assert.ok(
    result.errors.includes('MISSING_PRODUCTION_SOURCE:src/undeclared.ts'),
    result.errors.join('; '),
  );
});

test('AD-20 rejects a manifest production source not present in the checkout', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts', 'src/phantom.ts'],
    coveredEntries: ['src/a.ts', 'src/phantom.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(result.ok, false);
  assert.ok(
    result.errors.includes('UNRECOGNIZED_PRODUCTION_SOURCE:src/phantom.ts'),
    result.errors.join('; '),
  );
});

test('AD-20 rejects an uncovered production source', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts', 'src/b.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts', 'src/b.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(result.ok, false);
  assert.ok(
    result.errors.includes('UNCOVERED_PRODUCTION_SOURCE:src/b.ts'),
    result.errors.join('; '),
  );
});

test('AD-20 accepts covered non-production only with a permitted exclusion', () => {
  const okResult = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts', 'tests/x.test.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: ['tests/**'],
    permittedExclusions: ['tests/**'],
  });
  assert.equal(okResult.ok, true, okResult.errors.join('; '));

  const extraResult = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts', 'tests/x.test.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(extraResult.ok, false);
  assert.ok(
    extraResult.errors.includes('EXTRA_COVERED_SOURCE:tests/x.test.ts'),
    extraResult.errors.join('; '),
  );
});

test('AD-20 rejects a policyless exclusion', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: ['unknown/**'],
    permittedExclusions: ['tests/**'],
  });
  assert.equal(result.ok, false);
  assert.ok(
    result.errors.includes('POLICYLESS_EXCLUSION:unknown/**'),
    result.errors.join('; '),
  );
});

test('AD-20 a non-source checkout asset is accounted for without owing coverage', () => {
  const missingResult = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts', 'src/app/viewer/index.html'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(missingResult.ok, false);
  assert.ok(
    missingResult.errors.includes(
      'MISSING_PRODUCTION_SOURCE:src/app/viewer/index.html',
    ),
    missingResult.errors.join('; '),
  );

  const declaredResult = accountSources({
    productionEntries: ['src/a.ts'],
    coveredEntries: ['src/a.ts'],
    checkoutEntries: ['src/a.ts', 'src/app/viewer/index.html'],
    exclusions: [],
    permittedExclusions: [],
    nonSourceCheckoutAssets: ['src/**/*.html'],
  });
  assert.equal(declaredResult.ok, true, declaredResult.errors.join('; '));
});

test('AD-20 rejects duplicate production and covered source entries', () => {
  const result = accountSources({
    productionEntries: ['src/a.ts', 'src/a.ts'],
    coveredEntries: ['src/a.ts', 'src/a.ts'],
    checkoutEntries: ['src/a.ts'],
    exclusions: [],
    permittedExclusions: [],
  });
  assert.equal(result.ok, false);
  assert.ok(
    result.errors.includes('DUPLICATE_PRODUCTION_SOURCE:src/a.ts'),
    result.errors.join('; '),
  );
  assert.ok(
    result.errors.includes('DUPLICATE_COVERED_SOURCE:src/a.ts'),
    result.errors.join('; '),
  );
});
