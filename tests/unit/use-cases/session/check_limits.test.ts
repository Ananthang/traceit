import { describe, test, expect, vi } from 'vitest';
import { CheckLimitsUseCase } from '../../../../src/use-cases/session/check_limits';

describe('CheckLimitsUseCase', () => {
  test('stops capture when duration limit reached', async () => {
    const clock = {
      stamp: vi.fn().mockReturnValue({ sessionOffset: 60 * 60 * 1000 })
    };
    const stopUc = {
      execute: vi.fn().mockResolvedValue(true)
    };
    const accounting = {
      getEstimatedStorageBytes: vi.fn().mockResolvedValue(0)
    };
    const broadcastWarning = vi.fn();
    
    const useCase = new CheckLimitsUseCase(clock as any, stopUc as any, accounting, broadcastWarning);
    
    await useCase.execute({
      id: 'session-1',
      sourceType: 'active_tab',
      consentRevision: 1,
      coordinatorRevision: 1,
      startedAt: 0,
      limits: { maxDurationMs: 60 * 60 * 1000, maxStorageBytes: 1024 }
    });
    
    expect(stopUc.execute).toHaveBeenCalledWith('session-1', 'duration_limit_reached');
  });

  test('stops capture when storage limit reached', async () => {
    const clock = {
      stamp: vi.fn().mockReturnValue({ sessionOffset: 0 })
    };
    const stopUc = {
      execute: vi.fn().mockResolvedValue(true)
    };
    const accounting = {
      getEstimatedStorageBytes: vi.fn().mockResolvedValue(2 * 1024 * 1024 * 1024)
    };
    const broadcastWarning = vi.fn();
    
    const useCase = new CheckLimitsUseCase(clock as any, stopUc as any, accounting, broadcastWarning);
    
    await useCase.execute({
      id: 'session-1',
      sourceType: 'active_tab',
      consentRevision: 1,
      coordinatorRevision: 1,
      startedAt: 0,
      limits: { maxDurationMs: 60 * 60 * 1000, maxStorageBytes: 2 * 1024 * 1024 * 1024 }
    });
    
    expect(stopUc.execute).toHaveBeenCalledWith('session-1', 'storage_limit_reached');
  });

  test('emits warning at 80% and 90%', async () => {
    const clock = {
      stamp: vi.fn().mockReturnValue({ sessionOffset: 0 })
    };
    const stopUc = {
      execute: vi.fn()
    };
    const accounting = {
      getEstimatedStorageBytes: vi.fn()
    };
    const broadcastWarning = vi.fn();
    
    const useCase = new CheckLimitsUseCase(clock as any, stopUc as any, accounting, broadcastWarning);
    
    const maxStorage = 1000;
    
    // 80%
    accounting.getEstimatedStorageBytes.mockResolvedValueOnce(800);
    await useCase.execute({ id: 's-1', sourceType: 'active_tab', consentRevision: 1, coordinatorRevision: 1, startedAt: 123, limits: { maxDurationMs: 1000, maxStorageBytes: maxStorage }});
    expect(broadcastWarning).toHaveBeenCalledWith('Approaching 80% of safety limit');
    
    broadcastWarning.mockClear();
    
    // 90%
    accounting.getEstimatedStorageBytes.mockResolvedValueOnce(900);
    await useCase.execute({ id: 's-1', sourceType: 'active_tab', consentRevision: 1, coordinatorRevision: 1, startedAt: 123, limits: { maxDurationMs: 1000, maxStorageBytes: maxStorage }});
    expect(broadcastWarning).toHaveBeenCalledWith('Approaching 90% of safety limit');
    
    expect(stopUc.execute).not.toHaveBeenCalled();
  });
});
