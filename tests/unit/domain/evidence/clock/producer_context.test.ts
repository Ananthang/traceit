import { describe, test, expect, vi } from 'vitest';
import { ProducerContext } from '../../../../../src/domain/evidence/clock/producer_context';
import type { SessionClockUseCase } from '../../../../../src/use-cases/evidence/session_clock';

describe('ProducerContext', () => {
  test('increments sequence and passes stable identity on each stamp', () => {
    const clockMock = {
      stamp: vi.fn((sessionId, producerId, seq, type) => ({
        sessionId,
        producerId,
        producerSequence: seq,
        eventType: type,
        sessionOffset: 100,
        sourceEpoch: 1000,
        calibrationId: 'c1'
      }))
    } as unknown as SessionClockUseCase;

    const ctx = new ProducerContext('sess-1', 'prod-1', clockMock);
    
    const s1 = ctx.stamp('action');
    expect(s1.producerSequence).toBe(1);
    expect(clockMock.stamp).toHaveBeenCalledWith('sess-1', 'prod-1', 1, 'action');
    
    const s2 = ctx.stamp('action');
    expect(s2.producerSequence).toBe(2);
    expect(clockMock.stamp).toHaveBeenCalledWith('sess-1', 'prod-1', 2, 'action');
  });
});
