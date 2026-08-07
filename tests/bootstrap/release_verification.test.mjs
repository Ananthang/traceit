import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {
  blockingGates,
  requiredEvidenceOutputs,
  validateVerificationManifest,
} from '../../tools/verification/manifest.ts';
import {
  assertEvidenceCurrent,
  assertVerdictBindingsCurrent,
  isCurrentRun,
  validateVerdictShape,
} from '../../tools/verification/verdict.mjs';
import {
  enforceBootstrapExemption,
  validateBootstrapExemption,
} from '../../tools/verification/exemption.mjs';
import {runSourceAccounting} from '../../tools/verification/source_accounting.mjs';

function completeVerdict() {
  const digest = 'a'.repeat(64);
  return {
    schema_version: 1,
    run_id: '12345678-1234-4123-8123-123456789abc',
    completed_at: '2026-08-01T00:00:00.000Z',
    source_commit: 'a'.repeat(40),
    source_tree_digest: digest,
    manifest_digest: digest,
    lockfile_digest: digest,
    toolchain_digest: digest,
    evidence_hashes: Object.fromEntries(
      requiredEvidenceOutputs.map((path) => [path, digest]),
    ),
    gates: blockingGates.map(({id}) => ({id, status: 'passed'})),
    merge_authorized: true,
    release_authorized: false,
  };
}

function completeEvidenceByPath(verdict) {
  return new Map(
    Object.entries(verdict.evidence_hashes).map(([path, hash]) => [
      path,
      {hash, runId: verdict.run_id, status: 'passed'},
    ]),
  );
}

test('AC-4 owns every blocking gate in one verification manifest', () => {
  assert.equal(validateVerificationManifest(), true);
  const ids = blockingGates.map(({id}) => id);
  for (const gate of [
    'immutable-install',
    'lint',
    'format',
    'typecheck',
    'unit',
    'source-accounting',
    'build',
    'bootstrap-contracts',
    'browser',
    'package-local-assets',
  ]) {
    assert.ok(ids.includes(gate), `${gate} must be a blocking gate`);
  }
  assert.equal(new Set(ids).size, ids.length, 'gate ids must be unique');
});

test('AD-20 the gate list is locked to an exact count and order, not just membership', () => {
  // Membership-only checks let a tenth (or eleventh) gate pass silently; this
  // pins the full sequence so any addition or reordering is a deliberate,
  // visible edit to this test.
  assert.deepEqual(
    blockingGates.map(({id}) => id),
    [
      'immutable-install',
      'lint',
      'format',
      'typecheck',
      'unit',
      'source-accounting',
      'build',
      'bootstrap-contracts',
      'browser',
      'package-local-assets',
    ],
  );
  const unitIndex = blockingGates.findIndex(({id}) => id === 'unit');
  const sourceAccountingIndex = blockingGates.findIndex(
    ({id}) => id === 'source-accounting',
  );
  assert.ok(
    unitIndex < sourceAccountingIndex,
    'source-accounting depends on coverage the unit gate produces and must run after it',
  );
});

test('AD-20 AC-10 rejects duplicate manifest gate and evidence declarations', () => {
  assert.throws(
    () =>
      validateVerificationManifest({
        gates: [blockingGates[0], blockingGates[0]],
      }),
    /VERIFICATION_MANIFEST_DUPLICATE:gate-id/u,
  );
  assert.throws(
    () =>
      validateVerificationManifest({
        evidenceOutputs: [
          ...requiredEvidenceOutputs,
          requiredEvidenceOutputs[0],
        ],
      }),
    /VERIFICATION_MANIFEST_DUPLICATE:evidence-path/u,
  );
  assert.throws(
    () =>
      validateVerificationManifest({
        nonSourceCheckoutAssets: ['src/**/*.html', 'src/**/*.html'],
      }),
    /VERIFICATION_MANIFEST_DUPLICATE:non-source-checkout-asset/u,
  );
});

test('AC-4 enforces the verifier-only bootstrap exemption', async () => {
  assert.equal(await enforceBootstrapExemption(), true);
});

test('AC-4 accepts a complete current-run verdict', async () => {
  const verdict = completeVerdict();
  assert.equal(await validateVerdictShape(verdict), true);
  assert.equal(isCurrentRun(verdict, verdict.run_id), true);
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

test('AD-20 AC-11 verdict schema rejects malformed run and digest bindings', async () => {
  const badRun = completeVerdict();
  badRun.run_id = 'reused-run';
  await assert.rejects(
    () => validateVerdictShape(badRun),
    /VERDICT_SCHEMA_INVALID/u,
  );

  const badDigest = completeVerdict();
  badDigest.lockfile_digest = 'not-a-sha256';
  await assert.rejects(
    () => validateVerdictShape(badDigest),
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

test('AD-20 rejects a verdict with a duplicate gate id', async () => {
  const verdict = completeVerdict();
  verdict.gates = [...verdict.gates, {id: 'lint', status: 'passed'}];
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_DUPLICATE_GATE:lint/u,
  );
});

test('AD-20 rejects a verdict with an unknown (extra) gate id', async () => {
  const verdict = completeVerdict();
  verdict.gates.push({id: 'mystery-gate', status: 'passed'});
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_UNKNOWN_GATE:mystery-gate/u,
  );
});

test('AD-20 rejects a verdict with an unknown (extra) evidence path', async () => {
  const verdict = completeVerdict();
  verdict.evidence_hashes['release/evidence/mystery.json'] = 'b'.repeat(64);
  await assert.rejects(
    () => validateVerdictShape(verdict),
    /VERDICT_UNKNOWN_EVIDENCE:release\/evidence\/mystery\.json/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: reactivation is rejected', () => {
  const tampered = {
    self_verification_backfill: {
      status: 'complete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
    permitted_scope: 'tools/verification/**',
    status: 'active',
    active_exemptions: ['tools/verification/manifest.ts'],
    expired_by: 'src/**',
    reason: 'tampered',
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_NOT_EXPIRED/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: non-empty active_exemptions with expired status', () => {
  const tampered = {
    self_verification_backfill: {
      status: 'complete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
    permitted_scope: 'tools/verification/**',
    status: 'expired',
    active_exemptions: ['tools/verification/manifest.ts'],
    expired_by: 'src/**',
    reason: 'tampered',
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_STATUS_INCONSISTENT: expired status still lists/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: scope escape beyond verifier source', () => {
  const tampered = {
    self_verification_backfill: {
      status: 'complete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
    permitted_scope: 'tools/verification/**',
    status: 'active',
    active_exemptions: ['src/feature/store.ts'],
    expired_by: 'src/**',
    reason: 'tampered',
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_SCOPE_ESCAPE:src\/feature\/store\.ts/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: invalid permitted_scope (self-coverage)', () => {
  const tampered = {
    self_verification_backfill: {
      status: 'complete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
    permitted_scope: 'src/**',
    status: 'expired',
    active_exemptions: [],
    expired_by: 'src/**',
    reason: 'tampered',
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_SCOPE_INVALID:src\/\*\* is not a permitted non-production exclusion/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: active_exemptions is not an array', () => {
  const tampered = {
    self_verification_backfill: {
      status: 'complete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
    permitted_scope: 'tools/verification/**',
    status: 'active',
    active_exemptions: 'tools/verification/manifest.ts',
    expired_by: 'src/**',
    reason: 'tampered',
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_SHAPE_INVALID:active_exemptions must be an array/u,
  );
});

test('AD-15 AC-12 bootstrap exemption tamper: incomplete self-verification backfill', () => {
  const tampered = {
    permitted_scope: 'tools/verification/**',
    status: 'expired',
    active_exemptions: [],
    expired_by: 'src/**',
    reason: 'tampered',
    self_verification_backfill: {
      status: 'incomplete',
      gate_id: 'bootstrap-contracts',
      evidence_path: 'release/evidence/bootstrap-contracts.json',
    },
  };
  assert.throws(
    () => validateBootstrapExemption(tampered),
    /EXEMPTION_SELF_VERIFICATION_INCOMPLETE/u,
  );
});

test('AD-15 AC-11 stale verdict bindings cannot authorize merge', () => {
  const verdict = completeVerdict();
  assert.throws(
    () =>
      assertVerdictBindingsCurrent(verdict, {
        source_commit: 'different-commit',
        source_tree_digest: verdict.source_tree_digest,
        manifest_digest: verdict.manifest_digest,
        lockfile_digest: verdict.lockfile_digest,
        toolchain_digest: verdict.toolchain_digest,
      }),
    /VERDICT_STALE:source_commit/u,
  );
  assert.throws(
    () =>
      assertVerdictBindingsCurrent(verdict, {
        source_commit: verdict.source_commit,
        source_tree_digest: 'different-tree',
        manifest_digest: verdict.manifest_digest,
        lockfile_digest: verdict.lockfile_digest,
        toolchain_digest: verdict.toolchain_digest,
      }),
    /VERDICT_STALE:source_tree_digest/u,
  );
  assert.throws(
    () =>
      assertVerdictBindingsCurrent(verdict, {
        source_commit: verdict.source_commit,
        source_tree_digest: verdict.source_tree_digest,
        manifest_digest: 'different-manifest',
        lockfile_digest: verdict.lockfile_digest,
        toolchain_digest: verdict.toolchain_digest,
      }),
    /VERDICT_STALE:manifest_digest/u,
  );
  assert.throws(
    () =>
      assertVerdictBindingsCurrent(verdict, {
        source_commit: verdict.source_commit,
        source_tree_digest: verdict.source_tree_digest,
        manifest_digest: verdict.manifest_digest,
        lockfile_digest: 'b'.repeat(64),
        toolchain_digest: verdict.toolchain_digest,
      }),
    /VERDICT_STALE:lockfile_digest/u,
  );
  assert.throws(
    () =>
      assertVerdictBindingsCurrent(verdict, {
        source_commit: verdict.source_commit,
        source_tree_digest: verdict.source_tree_digest,
        manifest_digest: verdict.manifest_digest,
        lockfile_digest: verdict.lockfile_digest,
        toolchain_digest: 'b'.repeat(64),
      }),
    /VERDICT_STALE:toolchain_digest/u,
  );
});

test('AD-15 AC-11 missing evidence file is stale and cannot authorize merge', () => {
  const verdict = completeVerdict();
  const evidenceByPath = completeEvidenceByPath(verdict);
  evidenceByPath.delete('release/evidence/lint.json');
  assert.throws(
    () => assertEvidenceCurrent(verdict, evidenceByPath),
    /VERDICT_EVIDENCE_STALE:release\/evidence\/lint\.json: file is missing/u,
  );
});

test('AD-15 AC-11 reused/generated artifact evidence is rejected on hash mismatch', () => {
  const verdict = completeVerdict();
  const evidenceByPath = completeEvidenceByPath(verdict);
  evidenceByPath.set('release/evidence/lint.json', {
    hash: 'wrong-hash',
    runId: verdict.run_id,
    status: 'passed',
  });
  assert.throws(
    () => assertEvidenceCurrent(verdict, evidenceByPath),
    /VERDICT_EVIDENCE_STALE:release\/evidence\/lint\.json/u,
  );
});

test('AD-15 AC-11 concurrent-run mixing is rejected via evidence run_id', () => {
  const verdict = completeVerdict();
  const evidenceByPath = completeEvidenceByPath(verdict);
  const lintEvidence = evidenceByPath.get('release/evidence/lint.json');
  evidenceByPath.set('release/evidence/lint.json', {
    ...lintEvidence,
    runId: 'different-run',
  });
  assert.throws(
    () => assertEvidenceCurrent(verdict, evidenceByPath),
    /VERDICT_EVIDENCE_RUN_MISMATCH:release\/evidence\/lint\.json/u,
  );
});

test('AD-15 AC-11 a non-passed (partial/stale) gate evidence is rejected', () => {
  const verdict = completeVerdict();
  const evidenceByPath = completeEvidenceByPath(verdict);
  const lintEvidence = evidenceByPath.get('release/evidence/lint.json');
  evidenceByPath.set('release/evidence/lint.json', {
    ...lintEvidence,
    status: 'failed',
  });
  assert.throws(
    () => assertEvidenceCurrent(verdict, evidenceByPath),
    /VERDICT_EVIDENCE_PARTIAL:release\/evidence\/lint\.json/u,
  );
});

test('AD-15 the run-local verdict and evidence artifacts stay gitignored', async () => {
  const gitignore = await readFile('.gitignore', 'utf8');
  for (const pattern of [
    'release/verification_verdict.json',
    'release/verification_verdict.json.*.tmp',
    'release/evidence/',
    'release/package_inventory.json',
    'coverage/',
  ]) {
    assert.ok(
      gitignore.includes(pattern),
      `.gitignore must exclude ${pattern} — it is regenerated per run, not a committed input`,
    );
  }
});

test('AD-20 source accounting passes after the unit gate', async () => {
  // In the verify:release order the unit gate runs before bootstrap-contracts,
  // so coverage/lcov.info exists; if it does not, this contract cannot be
  // evaluated standalone.
  try {
    assert.equal(await runSourceAccounting(), true);
  } catch (error) {
    if (/SOURCE_ACCOUNTING_NO_COVERAGE/u.test(error.message)) {
      assert.fail(
        'source accounting requires the unit gate coverage; run `yarn verify:release`',
      );
    }
    throw error;
  }
});
