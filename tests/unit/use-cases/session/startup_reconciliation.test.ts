import { describe, test, expect, vi } from 'vitest';
import { StartupReconciliationUseCase } from '../../../../src/use-cases/session/startup_reconciliation';

describe('StartupReconciliationUseCase', () => {
  test('recovers session', async () => {
    const repo = { updateSessionStatus: vi.fn().mockResolvedValue(undefined), getSession: vi.fn() };
    const uc = new StartupReconciliationUseCase(repo);
    
    const result = await uc.recover('s1');
    expect(result).toBe(true);
    expect(repo.updateSessionStatus).toHaveBeenCalledWith('s1', 'partial', 'Recovered from unclean state');
  });

  test('deletes session via tombstone', async () => {
    const repo = { updateSessionStatus: vi.fn().mockResolvedValue(undefined), getSession: vi.fn() };
    const uc = new StartupReconciliationUseCase(repo);
    
    const result = await uc.delete('s1');
    expect(result).toBe(true);
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(1, 's1', 'deleting');
    expect(repo.updateSessionStatus).toHaveBeenNthCalledWith(2, 's1', 'deleted');
  });
});
