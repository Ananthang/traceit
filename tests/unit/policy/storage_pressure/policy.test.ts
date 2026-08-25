import { describe, test, expect, vi } from 'vitest';
import { StoragePressurePolicy } from '../../../../src/policy/storage_pressure/policy';

describe('StoragePressurePolicy', () => {
  test('returns warning when > 85%', async () => {
    const port = { getEstimate: vi.fn().mockResolvedValue({ usageBytes: 860, quotaBytes: 1000, isReliable: true }) };
    const policy = new StoragePressurePolicy(port);
    const result = await policy.checkPressure();
    expect(result.warning).toBe(true);
    expect(result.isFull).toBe(false);
    expect(result.text).toBe('Storage is nearly full');
  });
  
  test('returns full when > 95%', async () => {
    const port = { getEstimate: vi.fn().mockResolvedValue({ usageBytes: 960, quotaBytes: 1000, isReliable: true }) };
    const policy = new StoragePressurePolicy(port);
    const result = await policy.checkPressure();
    expect(result.warning).toBe(true);
    expect(result.isFull).toBe(true);
    expect(result.text).toBe('Storage is full');
  });
});
