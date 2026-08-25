import { describe, test, expect } from 'vitest';
import { compareRecords } from '../../../../../src/domain/evidence/clock/comparator';
import type { RecordMetadata } from '../../../../../src/domain/evidence/clock/model';

describe('Clock Comparator', () => {
  const base: RecordMetadata = {
    sessionId: 's1',
    calibrationId: 'c1',
    producerId: 'p1',
    producerSequence: 1,
    sourceEpoch: 1000,
    sessionOffset: 100,
    eventType: 'action'
  };

  test('orders by session offset primarily', () => {
    const early = { ...base, sessionOffset: 99 };
    const late = { ...base, sessionOffset: 101 };
    expect(compareRecords(early, late)).toBeLessThan(0);
    expect(compareRecords(late, early)).toBeGreaterThan(0);
  });

  test('ties on offset break by event type priority', () => {
    const lifecycle = { ...base, eventType: 'lifecycle' as const };
    const marker = { ...base, eventType: 'marker' as const };
    const action = { ...base, eventType: 'action' as const };
    const consoleEvent = { ...base, eventType: 'console' as const };
    const network = { ...base, eventType: 'network' as const };
    const media = { ...base, eventType: 'media' as const };

    expect(compareRecords(lifecycle, marker)).toBeLessThan(0);
    expect(compareRecords(marker, consoleEvent)).toBeLessThan(0);
    expect(compareRecords(consoleEvent, network)).toBeLessThan(0);
    expect(compareRecords(network, media)).toBeLessThan(0);
    
    // marker and action tie
    expect(compareRecords(marker, action)).toBe(0);
  });

  test('ties on priority break by producer identity (stable string compare)', () => {
    const p1 = { ...base, eventType: 'marker' as const, producerId: 'apple' };
    const p2 = { ...base, eventType: 'action' as const, producerId: 'banana' };
    expect(compareRecords(p1, p2)).toBeLessThan(0); // apple < banana
  });

  test('ties on producer identity break by sequence', () => {
    const seq1 = { ...base, producerSequence: 1 };
    const seq2 = { ...base, producerSequence: 2 };
    expect(compareRecords(seq1, seq2)).toBeLessThan(0);
  });

  test('identical records tie', () => {
    expect(compareRecords(base, base)).toBe(0);
  });
});
