export interface StorageEstimate {
  usageBytes: number;
  quotaBytes: number;
  isReliable: boolean;
}

export type StorageEstimateResult =
  | { state: 'safe'; usage: number; quota: number }
  | { state: 'unsafe_headroom'; usage: number; quota: number; required: number }
  | { state: 'unavailable' };

export interface StoragePressurePort {
  probeStorage?(): Promise<StorageEstimateResult>;
  getEstimate?(): Promise<StorageEstimate>;
}
