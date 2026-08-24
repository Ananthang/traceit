import { describe, expect, it, vi } from 'vitest';
import { CheckReadinessUseCase } from '../../../../src/use-cases/readiness/check_readiness';
import type { ReadinessPort } from '../../../../src/domain/ports/readiness_port';
import type { StoragePressurePort } from '../../../../src/domain/ports/storage_pressure_port';

function makeReadinessPort(overrides: Partial<ReadinessPort> = {}): ReadinessPort {
  return {
    probeCurrentTab: vi.fn().mockResolvedValue({ title: '', host: 'example.com' }),
    probePermissions: vi.fn().mockResolvedValue(true),
    requestPermissions: vi.fn().mockResolvedValue(true),
    subscribeToChanges: vi.fn(),
    ...overrides,
  };
}

describe('CheckReadinessUseCase', () => {
  it('returns ready when all probes pass', async () => {
    const readinessPort = makeReadinessPort();
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute(['tabs']);
    expect(result.readiness.kind).toBe('ready');
    expect(result.storage).toEqual({ state: 'safe', usage: 10, quota: 100 });
  });

  it('projects unsupported_or_restricted if tab is restricted', async () => {
    const readinessPort = makeReadinessPort({
      probeCurrentTab: vi.fn().mockResolvedValue({ error: 'restricted' }),
    });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute();

    expect(result.readiness.kind).toBe('unsupported_or_restricted');
    if (result.readiness.kind === 'unsupported_or_restricted') {
      expect(result.readiness.blocker.type).toBe('restricted_page');
    }
    // Storage must still be reported even though a tab restriction wins
    // precedence (AC-1: headroom is shown whenever readiness is checked).
    expect(result.storage).toEqual({ state: 'safe', usage: 10, quota: 100 });
  });

  it('projects unsupported_or_restricted with unsupported_url when the tab is merely unavailable', async () => {
    const readinessPort = makeReadinessPort({
      probeCurrentTab: vi.fn().mockResolvedValue({ error: 'unavailable' }),
    });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute();

    expect(result.readiness).toEqual({
      kind: 'unsupported_or_restricted',
      blocker: { type: 'unsupported_url', reason: 'unavailable' },
    });
  });

  it('projects storage_unsafe with estimation_unavailable when storage cannot be estimated', async () => {
    const readinessPort = makeReadinessPort();
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'unavailable' }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute();

    expect(result.readiness).toEqual({
      kind: 'storage_unsafe',
      blocker: { type: 'estimation_unavailable', reason: 'Storage estimation unavailable' },
    });
  });

  it('projects storage_unsafe before permissions check if storage is unsafe', async () => {
    const readinessPort = makeReadinessPort({
      probePermissions: vi.fn().mockResolvedValue(false), // even if permissions fail
    });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'unsafe_headroom', usage: 99, quota: 100, required: 50 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute(['tabs']);

    expect(result.readiness.kind).toBe('storage_unsafe');
  });

  it('projects permission_required if permissions are missing', async () => {
    const readinessPort = makeReadinessPort({
      probePermissions: vi.fn().mockResolvedValue(false),
    });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute(['tabs', 'activeTab']);

    expect(result.readiness.kind).toBe('permission_required');
    if (result.readiness.kind === 'permission_required') {
      expect(result.readiness.blocker.missingPermissions).toEqual(['tabs', 'activeTab']);
    }
  });

  it('falls back to unsupported_or_restricted when a probe throws unexpectedly', async () => {
    const readinessPort = makeReadinessPort({
      probeCurrentTab: vi.fn().mockRejectedValue(new Error('boom')),
    });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const result = await useCase.execute();

    expect(result.readiness).toEqual({
      kind: 'unsupported_or_restricted',
      blocker: { type: 'missing_api', reason: 'Failed to probe browser capabilities' },
    });
    expect(result.storage).toEqual({ state: 'unavailable' });
  });

  it('subscribes through the readiness port', () => {
    const unsubscribe = vi.fn();
    const subscribeToChanges = vi.fn().mockReturnValue(unsubscribe);
    const readinessPort = makeReadinessPort({ subscribeToChanges });
    const storagePort: StoragePressurePort = {
      probeStorage: vi.fn().mockResolvedValue({ state: 'safe', usage: 10, quota: 100 }),
    };

    const useCase = new CheckReadinessUseCase(readinessPort, storagePort);
    const callback = vi.fn();
    const result = useCase.subscribe(callback);

    expect(subscribeToChanges).toHaveBeenCalledWith(callback);
    expect(result).toBe(unsubscribe);
  });
});
