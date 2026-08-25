/**
 * @vitest-environment jsdom
 */
import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { IndexedDBEventRepository } from '../../src/infrastructure/persistence/indexeddb/event_repository';
import { deleteDatabase, openDatabase } from '../../src/infrastructure/persistence/indexeddb/database';
import type { TraceEvent } from '../../src/domain/evidence/events/model';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';

describe('IndexedDBEventRepository', () => {
  let repository: IndexedDBEventRepository;

  beforeEach(async () => {
    (globalThis as any).indexedDB = indexedDB;
    if (!indexedDB.databases) {
      (indexedDB as any).databases = async () => [];
    }
    await deleteDatabase({ indexedDB, IDBKeyRange });
    repository = new IndexedDBEventRepository({ indexedDB, IDBKeyRange });
  });

  afterEach(async () => {
    await deleteDatabase({ indexedDB, IDBKeyRange });
  });

  test('AC-17.1: appends events in monotonic sequence order and advances watermark', async () => {
    const event1: TraceEvent = {
      id: 'e1', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const event2: TraceEvent = {
      id: 'e2', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 20, producerSequence: 1, calibrationId: 'c1', sourceEpoch: 1010, eventType: 'console' }
    };

    await repository.appendEvents([event1, event2]);

    const events = await repository.getEventsBySession('s1');
    expect(events.length).toBe(2);
    expect(events[0]!.id).toBe('e1');
    expect(events[1]!.id).toBe('e2');

    const watermark = await repository.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(2);
  });

  test('AC-17.2: rejects conflicting duplicate content and preserves committed records', async () => {
    const event1: TraceEvent = {
      id: 'e1', type: 'console', payload: { level: 'info', args: [{ type: 'string', value: 'original' }], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const conflictingEvent1: TraceEvent = {
      id: 'e1', type: 'console', payload: { level: 'warn', args: [{ type: 'string', value: 'conflict' }], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 15, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1005, eventType: 'console' }
    };
    const event2: TraceEvent = {
      id: 'e2', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 20, producerSequence: 1, calibrationId: 'c1', sourceEpoch: 1010, eventType: 'console' }
    };

    await repository.appendEvents([event1]);
    // Conflicting content for the same primary key is rejected, not overwritten
    await expect(repository.appendEvents([conflictingEvent1, event2])).rejects.toThrow('INTEGRITY_FAILURE');

    const events = await repository.getEventsBySession('s1');
    expect(events.length).toBe(1);
    expect(events[0]!.id).toBe('e1');
    expect((events[0]!.payload as any).args[0].value).toBe('original');

    const watermark = await repository.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(1);

    // A true idempotent replay (identical content) is a no-op and does not throw
    await expect(repository.appendEvents([event1])).resolves.toBeUndefined();
    const stillOne = await repository.getEventsBySession('s1');
    expect(stillOne.length).toBe(1);
  });

  test('AC-17.3: missing-range gap: watermark never advances across a missing sequence', async () => {
    const event0: TraceEvent = {
      id: 'e0', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const event2: TraceEvent = {
      id: 'e2', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 30, producerSequence: 2, calibrationId: 'c1', sourceEpoch: 1020, eventType: 'console' }
    };

    // Append 0, then skip 1 and append 2
    await repository.appendEvents([event0]);
    let watermark = await repository.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(1);

    await repository.appendEvents([event2]);
    // Watermark must NOT advance across gap to 3; must stay at 1
    watermark = await repository.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(1);
  });

  test('AC-17.4: queue overflow / gap journal preallocation stores reserved gap records', async () => {
    await repository.preallocateGapJournal('s1', ['p1', 'p2']);

    const db = await openDatabase({ dependencies: { indexedDB, IDBKeyRange } });
    const count = await db.dexie.table('gapJournal').count();
    expect(count).toBe(22); // 10 ordinary + 1 terminal slot, per producer
  });

  test('AC-17.5: out-of-order batches delivered together are committed in deterministic sequence order', async () => {
    const event0: TraceEvent = {
      id: 'e0', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const event1: TraceEvent = {
      id: 'e1', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 20, producerSequence: 1, calibrationId: 'c1', sourceEpoch: 1010, eventType: 'console' }
    };
    const event2: TraceEvent = {
      id: 'e2', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 30, producerSequence: 2, calibrationId: 'c1', sourceEpoch: 1020, eventType: 'console' }
    };

    // Deliver batch in reverse order [2, 0, 1]
    await repository.appendEvents([event2, event0, event1]);

    const events = await repository.getEventsBySession('s1');
    expect(events.length).toBe(3);
    expect(events.map(e => e.metadata.producerSequence)).toEqual([0, 1, 2]);

    const watermark = await repository.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(3);
  });

  test('AC-17.6: multi-producer isolation within the same session', async () => {
    const p1Event0: TraceEvent = {
      id: 'p1_e0', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'producer_console', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const p2Event0: TraceEvent = {
      id: 'p2_e0', type: 'network', payload: {} as any,
      metadata: { sessionId: 's1', producerId: 'producer_network', sessionOffset: 12, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1002, eventType: 'network' }
    };
    const p1Event1: TraceEvent = {
      id: 'p1_e1', type: 'console', payload: { level: 'warn', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'producer_console', sessionOffset: 20, producerSequence: 1, calibrationId: 'c1', sourceEpoch: 1010, eventType: 'console' }
    };

    await repository.appendEvents([p1Event0]);
    await repository.appendEvents([p2Event0]);
    await repository.appendEvents([p1Event1]);

    const p1Watermark = await repository.getWatermark('s1', 'producer_console');
    const p2Watermark = await repository.getWatermark('s1', 'producer_network');

    expect(p1Watermark.nextSequence).toBe(2);
    expect(p2Watermark.nextSequence).toBe(1);

    const allEvents = await repository.getEventsBySession('s1');
    expect(allEvents.length).toBe(3);
  });

  test('AC-17.7: restart reconstruction recovers last acknowledged sequence', async () => {
    const event0: TraceEvent = {
      id: 'e0', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 10, producerSequence: 0, calibrationId: 'c1', sourceEpoch: 1000, eventType: 'console' }
    };
    const event1: TraceEvent = {
      id: 'e1', type: 'console', payload: { level: 'info', args: [], context: { available: false } },
      metadata: { sessionId: 's1', producerId: 'p1', sessionOffset: 20, producerSequence: 1, calibrationId: 'c1', sourceEpoch: 1010, eventType: 'console' }
    };

    await repository.appendEvents([event0, event1]);

    // Reconstruct new repository instance against same DB
    const reconstructedRepo = new IndexedDBEventRepository({ indexedDB, IDBKeyRange });
    const watermark = await reconstructedRepo.getWatermark('s1', 'p1');
    expect(watermark.nextSequence).toBe(2);
  });
});

