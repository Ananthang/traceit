import {afterEach, describe, expect, test, vi} from 'vitest';

import {ChromeStorageAdapter} from '../../../../../src/infrastructure/chrome/probes/storage_adapter';
import {MINIMUM_STORAGE_HEADROOM_BYTES} from '../../../../../src/domain/readiness/storage_policy';

const originalStorage = navigator.storage;

function setStorage(value: unknown): void {
  Object.defineProperty(navigator, 'storage', {
    value,
    configurable: true,
  });
}

describe('ChromeStorageAdapter', () => {
  afterEach(() => {
    setStorage(originalStorage);
  });

  test('reports unavailable when navigator.storage is missing', async () => {
    setStorage(undefined);
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'unavailable'});
  });

  test('reports unavailable when navigator.storage.estimate is missing', async () => {
    setStorage({});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'unavailable'});
  });

  test('reports unavailable when quota is zero', async () => {
    setStorage({estimate: vi.fn().mockResolvedValue({usage: 0, quota: 0})});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'unavailable'});
  });

  test('treats a missing usage/quota on the estimate as zero', async () => {
    setStorage({estimate: vi.fn().mockResolvedValue({})});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'unavailable'});
  });

  test('reports unsafe_headroom when free space is below the minimum', async () => {
    const quota = MINIMUM_STORAGE_HEADROOM_BYTES;
    const usage = quota - 1;
    setStorage({estimate: vi.fn().mockResolvedValue({usage, quota})});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({
      state: 'unsafe_headroom',
      usage,
      quota,
      required: MINIMUM_STORAGE_HEADROOM_BYTES,
    });
  });

  test('reports safe when headroom is at or above the minimum', async () => {
    const usage = 10 * 1024 * 1024;
    const quota = usage + MINIMUM_STORAGE_HEADROOM_BYTES;
    setStorage({estimate: vi.fn().mockResolvedValue({usage, quota})});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'safe', usage, quota});
  });

  test('reports unavailable when estimate() throws', async () => {
    setStorage({estimate: vi.fn().mockRejectedValue(new Error('boom'))});
    const adapter = new ChromeStorageAdapter();
    await expect(adapter.probeStorage()).resolves.toEqual({state: 'unavailable'});
  });
});
