import type { StoragePressurePort, StorageEstimateResult } from '../../../domain/ports/storage_pressure_port';
import { MINIMUM_STORAGE_HEADROOM_BYTES } from '../../../domain/readiness/storage_policy';

export class ChromeStorageAdapter implements StoragePressurePort {
  async probeStorage(): Promise<StorageEstimateResult> {
    try {
      if (!navigator.storage || !navigator.storage.estimate) {
        return { state: 'unavailable' };
      }

      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage ?? 0;
      const quota = estimate.quota ?? 0;

      // A non-positive quota means the browser could not give a real
      // estimate (e.g. restricted/incognito contexts) — that is the
      // worst case, not a "safe" one, so treat it as unavailable rather
      // than let the `< MINIMUM_STORAGE_HEADROOM_BYTES` check fall through.
      if (quota <= 0) {
        return { state: 'unavailable' };
      }

      const headroom = quota - usage;

      if (headroom < MINIMUM_STORAGE_HEADROOM_BYTES) {
        return {
          state: 'unsafe_headroom',
          usage,
          quota,
          required: MINIMUM_STORAGE_HEADROOM_BYTES,
        };
      }

      return { state: 'safe', usage, quota };
    } catch {
      return { state: 'unavailable' };
    }
  }
}
