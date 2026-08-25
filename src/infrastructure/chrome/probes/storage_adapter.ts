import type { StoragePressurePort, StorageEstimateResult, StorageEstimate } from '../../../domain/ports/storage_pressure_port';
import { MINIMUM_STORAGE_HEADROOM_BYTES } from '../../../domain/readiness/storage_policy';

export class ChromeStorageAdapter implements StoragePressurePort {
  async getEstimate(): Promise<StorageEstimate> {
    try {
      if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.estimate) {
        return { usageBytes: 0, quotaBytes: 0, isReliable: false };
      }

      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage ?? 0;
      const quota = estimate.quota ?? 0;

      if (quota <= 0) {
        return { usageBytes: usage, quotaBytes: quota, isReliable: false };
      }

      return {
        usageBytes: usage,
        quotaBytes: quota,
        isReliable: true,
      };
    } catch {
      return { usageBytes: 0, quotaBytes: 0, isReliable: false };
    }
  }

  async probeStorage(): Promise<StorageEstimateResult> {
    try {
      const est = await this.getEstimate();
      if (!est.isReliable || est.quotaBytes <= 0) {
        return { state: 'unavailable' };
      }

      const headroom = est.quotaBytes - est.usageBytes;

      if (headroom < MINIMUM_STORAGE_HEADROOM_BYTES) {
        return {
          state: 'unsafe_headroom',
          usage: est.usageBytes,
          quota: est.quotaBytes,
          required: MINIMUM_STORAGE_HEADROOM_BYTES,
        };
      }

      return { state: 'safe', usage: est.usageBytes, quota: est.quotaBytes };
    } catch {
      return { state: 'unavailable' };
    }
  }
}

