import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {blockingGates} from '../../tools/verification/manifest.ts';
import {
  isCurrentRun,
  validateVerdictShape,
} from '../../tools/verification/verdict.mjs';
import {enforceBootstrapExemption} from '../../tools/verification/exemption.mjs';

function completeVerdict() {
  return {
    schema_version: 1,
    run_id: 'run-current',
    completed_at: '2026-08-01T00:00:00.000Z',
    source_commit: 'abc123',
    source_tree_digest: 'tree',
    manifest_digest: 'manifest',
    lockfile_digest: 'lock',
    toolchain_digest: 'toolchain',
    evidence_hashes: Object.fromEntries(
      blockingGates.map(({id}) => [
        `release/evidence/${id}.json`,
        `hash-${id}`,
      ]),
    ),
    gates: blockingGates.map(({id}) => ({id, status: 'passed'})),
    merge_authorized: true,
    release_authorized: false,
  };
}

test('AC-4 owns every blocking gate in one verification manifest', () => {
  const ids = blockingGates.map(({id}) => id);
  for (const gate of [
    'immutable-install',
    'lint',
    'format',
    'typecheck',
    'unit',
    'browser',
    'build',
    'bootstrap-contracts',
    'package-local-assets',
  ]) {
    assert.ok(ids.includes(gate), `${gate} must be a blocking gate`);
  }
  assert.equal(new Set(ids).size, ids.length, 'gate ids must be unique');
});

test('AC-4 enforces the verifier-only bootstrap exemption', async () => {
  assert.equal(await enforceBootstrapExemption(), true);
});

test('AC-4 accepts a complete current-run verdict', async () => {
  const verdict = completeVerdict();
  assert.equal(await validateVerdictShape(verdict), true);
  assert.equal(isCurrentRun(verdict, 'run-current'), true);
  assert.equal(isCurrentRun(verdict, 'run-stale'), false);
});

test('AC-4 rejects a verdict that omits any blocking gate', async () => {
  const verdict = completeVerdict();
  verdict.gates = verdict.gates.slice(0, 1);
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_PARTIAL:gates/u,
  );
});

test('AC-4 rejects a verdict that omits any required evidence output', async () => {
  const verdict = completeVerdict();
  delete verdict.evidence_hashes['release/evidence/lint.json'];
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_PARTIAL:evidence/u,
  );
});

test('AC-4 rejects a verdict that does not authorize merge', async () => {
  const verdict = completeVerdict();
  verdict.merge_authorized = false;
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_MERGE_NOT_AUTHORIZED/u,
  );
});

test('AC-4 rejects a verdict with a failed gate or an unknown field', async () => {
  const failed = completeVerdict();
  failed.gates[0].status = 'failed';
  await assert.rejects(
    () => validateVerdictShape(failed),
    /VERDICT_SCHEMA_INVALID/u,
  );

  const extra = completeVerdict();
  extra.unexpected_field = true;
  await assert.rejects(
    () => validateVerdictShape(extra),
    /VERDICT_SCHEMA_INVALID/u,
  );
});

test('AC-4 rejects a verdict whose completed_at is not a timestamp', async () => {
  const verdict = completeVerdict();
  verdict.completed_at = 'x';
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_SCHEMA_INVALID/u,
  );
});

test('AC-4 verdict schema requires every current-checkout binding', async () => {
  const schema = JSON.parse(
    await readFile('release/verification_verdict.schema.json', 'utf8'),
  );
  for (const key of [
    'run_id',
    'completed_at',
    'source_commit',
    'source_tree_digest',
    'manifest_digest',
    'lockfile_digest',
    'toolchain_digest',
    'evidence_hashes',
  ]) {
    assert.ok(schema.required.includes(key), `${key} must be required`);
  }
});
