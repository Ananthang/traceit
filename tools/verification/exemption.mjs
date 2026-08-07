import {readFile} from 'node:fs/promises';

import {
  blockingGates,
  permittedNonProductionExclusions,
  requiredEvidenceOutputs,
} from './manifest.ts';

const exemptionPath = 'tools/verification/bootstrap_exemption.json';
// The verifier-only bootstrap exemption always scopes to verifier source
// specifically (never to any other permitted non-production exclusion, such
// as `tests/**`); the manifest membership check below only confirms this
// constant has not drifted out of the shared exclusion list.
const REQUIRED_BOOTSTRAP_SCOPE = 'tools/verification/**';

/**
 * Pure validator for the verifier-only bootstrap exemption. It enforces, not
 * merely records:
 *   - `permitted_scope` is one of the manifest's permitted non-production
 *     exclusions (verifier self-coverage stays scoped to verifier source);
 *   - status and `active_exemptions` are consistent;
 *   - no active exemption escapes the verifier scope; and
 *   - the exemption is expired once any production source exists.
 */
export function validateBootstrapExemption(exemption) {
  if (
    exemption.permitted_scope !== REQUIRED_BOOTSTRAP_SCOPE ||
    !permittedNonProductionExclusions.includes(exemption.permitted_scope)
  ) {
    throw new Error(
      `EXEMPTION_SCOPE_INVALID:${exemption.permitted_scope} is not a permitted non-production exclusion`,
    );
  }

  const active = exemption.active_exemptions ?? [];
  if (!Array.isArray(active)) {
    throw new Error(
      `EXEMPTION_SHAPE_INVALID:active_exemptions must be an array, got ${typeof active}`,
    );
  }
  if (exemption.status !== 'expired' && active.length === 0) {
    throw new Error(
      'EXEMPTION_STATUS_INCONSISTENT: active status with no entries',
    );
  }
  if (exemption.status === 'expired' && active.length > 0) {
    throw new Error(
      `EXEMPTION_STATUS_INCONSISTENT: expired status still lists ${active.join(', ')}`,
    );
  }

  // An active exemption may never reach beyond verifier source into
  // production. Derived from `permitted_scope` (already pinned to
  // `REQUIRED_BOOTSTRAP_SCOPE` above) rather than a second hardcoded literal,
  // which would just be a byte-identical duplicate of the same check.
  const requiredScopePrefix = exemption.permitted_scope.replace(/\*\*$/u, '');
  for (const entry of active) {
    if (!entry.startsWith(requiredScopePrefix)) {
      throw new Error(`EXEMPTION_SCOPE_ESCAPE:${entry}`);
    }
  }

  if (exemption.status !== 'expired') {
    throw new Error(
      `EXEMPTION_NOT_EXPIRED: must expire before ${exemption.expired_by}`,
    );
  }
  if (exemption.expired_by !== 'src/**') {
    throw new Error(`EXEMPTION_EXPIRY_INVALID:${exemption.expired_by}`);
  }

  const backfill = exemption.self_verification_backfill;
  const selfVerificationGateExists = blockingGates.some(
    ({id}) => id === backfill?.gate_id,
  );
  const selfVerificationEvidenceExists = requiredEvidenceOutputs.includes(
    backfill?.evidence_path,
  );
  if (
    backfill?.status !== 'complete' ||
    !selfVerificationGateExists ||
    !selfVerificationEvidenceExists
  ) {
    throw new Error('EXEMPTION_SELF_VERIFICATION_INCOMPLETE');
  }
  return true;
}

/**
 * Enforce the verifier-only bootstrap exemption rather than merely recording
 * it. An active exemption may only ever cover verifier source, and it must be
 * expired once any feature production code exists under the path it defers.
 */
export async function enforceBootstrapExemption() {
  let raw;
  try {
    raw = await readFile(exemptionPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`EXEMPTION_FILE_MISSING:${exemptionPath}`);
    }
    throw error;
  }
  let exemption;
  try {
    exemption = JSON.parse(raw);
  } catch {
    throw new Error(`EXEMPTION_FILE_NOT_JSON:${exemptionPath}`);
  }
  return validateBootstrapExemption(exemption);
}
