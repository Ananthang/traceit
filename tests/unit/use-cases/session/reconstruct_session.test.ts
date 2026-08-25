import { describe, test, expect, vi } from 'vitest';
import { ReconstructSessionUseCase } from '../../../../src/use-cases/session/reconstruct_session';

describe('ReconstructSessionUseCase', () => {
  test('returns null if no active session', async () => {
    const sessionRepo = { getActiveSession: vi.fn().mockResolvedValue(null) };
    const clock = { initialize: vi.fn() };
    const offscreenPort = { hasDocument: vi.fn(), pingDocument: vi.fn() };
    
    const uc = new ReconstructSessionUseCase(sessionRepo as any, clock as any, offscreenPort);
    const result = await uc.execute();
    
    expect(result).toBeNull();
    expect(clock.initialize).not.toHaveBeenCalled();
  });

  test('rehydrates clock and checks offscreen if active session exists', async () => {
    const session = { id: 's1', status: 'recording' };
    const sessionRepo = { getActiveSession: vi.fn().mockResolvedValue(session) };
    const clock = { initialize: vi.fn().mockResolvedValue(undefined) };
    const offscreenPort = { 
      hasDocument: vi.fn().mockResolvedValue(true), 
      pingDocument: vi.fn().mockResolvedValue(true) 
    };
    
    const uc = new ReconstructSessionUseCase(sessionRepo as any, clock as any, offscreenPort);
    const result = await uc.execute();
    
    expect(result).toBe(session);
    expect(clock.initialize).toHaveBeenCalled();
    expect(offscreenPort.hasDocument).toHaveBeenCalled();
    expect(offscreenPort.pingDocument).toHaveBeenCalled();
  });
});
