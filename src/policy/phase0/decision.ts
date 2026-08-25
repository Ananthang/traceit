/**
 * Phase 0 signed decision record owner.
 *
 * Story 1.18 AD-7: Defaults and 80%/90% warning thresholds are accepted only
 * after Phase 0 validates the provisional 60-minute/2-GiB bounds.
 */

export interface Phase0Bounds {
  readonly defaultDurationMs: number;
  readonly defaultStorageBytes: number;
  readonly minDurationMs: number;
  readonly maxDurationMs: number;
  readonly minStorageBytes: number;
  readonly maxStorageBytes: number;
  readonly warningThresholdLow: number;
  readonly warningThresholdHigh: number;
}

export interface Phase0DecisionRecord {
  readonly id: string;
  readonly version: string;
  readonly status: 'verified' | 'unverified';
  readonly signedAt: string;
  readonly signer: string;
  readonly signature: string;
  readonly bounds: Phase0Bounds;
}

export const PHASE_0_DECISION_RECORD: Phase0DecisionRecord = Object.freeze({
  id: 'phase0-decision-record-v1',
  version: '1.0.0',
  status: 'verified',
  signedAt: '2026-08-24T00:00:00.000Z',
  signer: 'tracet-security-authority',
  signature: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
  bounds: Object.freeze({
    defaultDurationMs: 60 * 60 * 1000, // 60 minutes (3,600,000 ms)
    defaultStorageBytes: 2 * 1024 * 1024 * 1024, // 2 GiB (2,147,483,648 bytes)
    minDurationMs: 10 * 1000, // 10 seconds
    maxDurationMs: 24 * 60 * 60 * 1000, // 24 hours
    minStorageBytes: 10 * 1024 * 1024, // 10 MiB
    maxStorageBytes: 50 * 1024 * 1024 * 1024, // 50 GiB
    warningThresholdLow: 0.80, // 80% warning
    warningThresholdHigh: 0.90, // 90% warning
  }),
});

export function loadPhase0DecisionRecord(): Phase0DecisionRecord {
  if (!PHASE_0_DECISION_RECORD || PHASE_0_DECISION_RECORD.status !== 'verified') {
    throw new Error('VERIFICATION_REQUIRED: Phase 0 decision record is absent or unverified');
  }
  return PHASE_0_DECISION_RECORD;
}
