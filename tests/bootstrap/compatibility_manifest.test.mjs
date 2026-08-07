import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {validateCompatibilityManifest} from '../../tools/verification/compatibility_manifest.mjs';
import {collectCheckoutBindingFiles} from '../../tools/verification/verdict.mjs';

function hex(seed) {
  return seed.repeat(64).slice(0, 64);
}

function validManifest() {
  return {
    schema_version: 1,
    extension: {version: '1.2.3', minimum_chrome_version: '116'},
    viewer: {version: '1.2.3'},
    compatibility: {
      archive_range: {min: 1, max: 2},
      protocol_range: {min: 1, max: 1},
      indexeddb_range: {min: 1, max: 1},
    },
    artifacts: {
      extension_package_sha256: hex('a'),
      viewer_package_sha256: hex('b'),
      sbom_sha256: hex('c'),
      third_party_notices_sha256: hex('d'),
    },
    build: {
      lockfile_sha256: hex('1'),
      toolchain_image_digest: `sha256:${hex('2')}`,
      locale: 'en-US',
      source_date_epoch: 1_786_032_000,
    },
    signature: {
      algorithm: 'ecdsa-with-sha256',
      signature: 'signature-value',
      certificate_fingerprint: hex('e'),
      signed_at: '2026-08-01T00:00:00.000Z',
    },
    source: {
      source_commit: hex('3'),
      source_tree_digest: hex('f'),
    },
    verification: {
      verdict_run_id: '12345678-1234-4123-8123-123456789abc',
      verification_verdict_sha256: hex('0'),
    },
  };
}

test('AD-21 AC-13 accepts a valid compatibility manifest', async () => {
  assert.equal(await validateCompatibilityManifest(validManifest()), true);
});

test('AD-21 AC-13 rejects an unknown top-level field', async () => {
  const manifest = validManifest();
  manifest.unexpected = true;
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /COMPATIBILITY_MANIFEST_INVALID:root\.unexpected: not permitted/u,
  );
});

test('AD-21 AC-13 rejects a missing required field', async () => {
  const manifest = validManifest();
  delete manifest.viewer;
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /root\.viewer: missing/u,
  );
});

test('AD-21 AC-13 rejects a non-version extension version', async () => {
  const manifest = validManifest();
  manifest.extension.version = 'not-a-version';
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /extension\.version: does not match pattern/u,
  );
});

test('AD-21 AC-13 rejects a malformed artifact hash', async () => {
  const manifest = validManifest();
  // Right length (64), wrong alphabet: isolates the pattern failure from the
  // unrelated minLength failure a short string would also trigger, so the
  // assertion pins the actual constraint that fired.
  manifest.artifacts.extension_package_sha256 = 'z'.repeat(64);
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /artifacts\.extension_package_sha256: does not match pattern/u,
  );
});

test('AD-21 AC-13 rejects a weak signature algorithm', async () => {
  const manifest = validManifest();
  manifest.signature.algorithm = 'md5';
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /signature\.algorithm: expected one of/u,
  );
});

test('AD-21 AC-13 rejects unpinned or incomplete build inputs', async () => {
  const unpinned = validManifest();
  // Right length, wrong alphabet: isolates the pattern failure.
  unpinned.build.toolchain_image_digest = `sha256:${'z'.repeat(64)}`;
  await assert.rejects(
    () => validateCompatibilityManifest(unpinned),
    /build\.toolchain_image_digest: does not match pattern/u,
  );

  const incomplete = validManifest();
  delete incomplete.build.source_date_epoch;
  await assert.rejects(
    () => validateCompatibilityManifest(incomplete),
    /build\.source_date_epoch: missing/u,
  );
});

test('AD-21 AC-13 rejects a source_commit or verdict_run_id shaped like the loose fixture the verdict schema would reject', async () => {
  const looseCommit = validManifest();
  // Right length (40), wrong alphabet: isolates the pattern failure from the
  // unrelated minLength failure a short fixture like 'abc123' would also
  // trigger, so the assertion pins the actual constraint that fired.
  looseCommit.source.source_commit = 'g'.repeat(40);
  await assert.rejects(
    () => validateCompatibilityManifest(looseCommit),
    /source\.source_commit: does not match pattern/u,
  );

  const looseRunId = validManifest();
  // Right length (36), wrong shape: isolates the pattern failure.
  looseRunId.verification.verdict_run_id = 'g'.repeat(36);
  await assert.rejects(
    () => validateCompatibilityManifest(looseRunId),
    /verification\.verdict_run_id: does not match pattern/u,
  );
});

test('AD-21 AC-13 rejects a zero-shaped minimum_chrome_version', async () => {
  const manifest = validManifest();
  manifest.extension.minimum_chrome_version = '0';
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /extension\.minimum_chrome_version: does not match pattern/u,
  );
});

test('AD-21 AC-13 rejects a non-integer range bound', async () => {
  const manifest = validManifest();
  manifest.compatibility.archive_range.min = 1.5;
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /compatibility\.archive_range\.min: expected integer/u,
  );
});

test('AD-21 AC-13 rejects a wrong schema_version const', async () => {
  const manifest = validManifest();
  manifest.schema_version = 2;
  await assert.rejects(
    () => validateCompatibilityManifest(manifest),
    /root: expected 2|root\.schema_version/u,
  );
});

test('AD-21 AC-13 the schema file is checked into the checkout/verdict binding', async () => {
  const binding = await collectCheckoutBindingFiles();
  assert.ok(
    binding.includes('release/compatibility_manifest.schema.json'),
    'compatibility manifest schema must be part of the source tree binding',
  );
  const schema = JSON.parse(
    await readFile('release/compatibility_manifest.schema.json', 'utf8'),
  );
  assert.equal(schema.additionalProperties, false);
  for (const key of [
    'schema_version',
    'extension',
    'viewer',
    'compatibility',
    'artifacts',
    'build',
    'signature',
    'source',
    'verification',
  ]) {
    assert.ok(schema.required.includes(key), `${key} must be required`);
  }
});
