import {readFile} from 'node:fs/promises';

import {permittedNonProductionExclusions} from './manifest.ts';

const exemptionPath = 'tools/verification/bootstrap_exemption.json';

/**
 * Enforce the verifier-only bootstrap exemption rather than merely recording
 * it. An active exemption may only ever cover verifier source, and it must be
 * expired once any feature production code exists under the path it defers.
 */
export async function enforceBootstrapExemption() {
  const exemption = JSON.parse(await readFile(exemptionPath, 'utf8'));

  if (!permittedNonProductionExclusions.includes(exemption.permitted_scope)) {
    throw new Error(
      `EXEMPTION_SCOPE_INVALID:${exemption.permitted_scope} is not a permitted non-production exclusion`,
    );
  }

  const active = exemption.active_exemptions ?? [];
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

  // An exemption may never reach beyond verifier source into production paths.
  for (const entry of active) {
    if (!entry.startsWith('tools/verification/')) {
      throw new Error(`EXEMPTION_SCOPE_ESCAPE:${entry}`);
    }
  }

  if (exemption.status !== 'expired') {
    throw new Error(
      `EXEMPTION_NOT_EXPIRED: must expire before ${exemption.expired_by}`,
    );
  }
  return true;
}
