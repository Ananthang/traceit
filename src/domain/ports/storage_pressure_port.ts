/**
 * Port for probing storage quota and usage without side effects.
 */
export interface StoragePressurePort {
  /**
   * Probes the current storage estimate.
   * Returns a promise with the current usage, quota, and whether it's safe to start a session.
   */
  probeStorage(): Promise<StorageEstimateResult>;
}

export type StorageEstimateResult =
  | { state: 'safe'; usage: number; quota: number }
  | { state: 'unsafe_headroom'; usage: number; quota: number; required: number }
  | { state: 'unavailable' };
