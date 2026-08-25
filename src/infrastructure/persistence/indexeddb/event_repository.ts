import type { TraceEvent } from '../../../domain/evidence/events/model';
import type { Table } from 'dexie';
import { type DatabaseDependencies, openDatabase, runTransaction } from './database';
import { getDefaultDependencies } from './default_dependencies';

export interface ProducerWatermark {
  id: string; // `${sessionId}:${producerId}`
  sessionId: string;
  producerId: string;
  nextSequence: number; // The next sequence number we expect to receive
}

export interface GapRecord {
  id: string;
  sessionId: string;
  producerId: string;
  startSequence: number;
  endSequence: number | null;
  reason: string;
  isTerminal?: boolean;
  byteBudget?: number;
  timestamp?: number;
}

function canonicalHash(obj: unknown): string {
  const serialize = (val: unknown): string => {
    if (val === null || typeof val !== 'object') {
      return JSON.stringify(val);
    }
    if (Array.isArray(val)) {
      return '[' + (val as unknown[]).map(serialize).join(',') + ']';
    }
    const keys = Object.keys(val).sort();
    return '{' + keys.map((k) => `${JSON.stringify(k)}:${serialize((val as Record<string, unknown>)[k])}`).join(',') + '}';
  };
  return serialize(obj);
}

/** Error raised when a primary-key collision carries conflicting content. */
interface IntegrityFailureError extends Error {
  code: 'INTEGRITY_FAILURE';
}

function newIntegrityFailureError(eventId: string): IntegrityFailureError {
  const error = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${eventId}`) as IntegrityFailureError;
  error.code = 'INTEGRITY_FAILURE';
  return error;
}


export class IndexedDBEventRepository {
  private dependencies: DatabaseDependencies;

  constructor(dependencies?: DatabaseDependencies) {
    this.dependencies = dependencies ?? getDefaultDependencies();
  }

  async preallocateGapJournal(sessionId: string, producerIds: string[], ordinarySlotsCount = 10): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await runTransaction(db, 'rw', ['gapJournal'], async () => {
        const store = db.dexie.table<GapRecord, string>('gapJournal');
        for (const producerId of producerIds) {
          // Preallocate N ordinary slots
          for (let i = 0; i < ordinarySlotsCount; i++) {
            const id = `${sessionId}:${producerId}:reserved:${i}`;
            await store.put({
              id,
              sessionId,
              producerId,
              startSequence: 0,
              endSequence: 0,
              reason: 'reserved_slot',
              isTerminal: false,
              byteBudget: 512,
            });
          }
          // Preallocate 1 terminal slot
          const terminalId = `${sessionId}:${producerId}:reserved:terminal`;
          await store.put({
            id: terminalId,
            sessionId,
            producerId,
            startSequence: 0,
            endSequence: 0,
            reason: 'reserved_terminal_slot',
            isTerminal: true,
            byteBudget: 512,
          });
        }
      });
    } finally {
      db.close();
    }
  }

  private async recordGapInTransaction(
    gapStore: Table<GapRecord, string>,
    sessionId: string,
    producerId: string,
    startSequence: number,
    endSequence: number | null,
    reason: string
  ): Promise<void> {
    const records: GapRecord[] = await gapStore
      .where('sessionId')
      .equals(sessionId)
      .and((r) => r.producerId === producerId)
      .toArray();

    // Find available ordinary reserved slot
    const ordinarySlot = records.find((r) => r.reason === 'reserved_slot' && !r.isTerminal);
    if (ordinarySlot) {
      // Check for adjacent gaps to merge
      const activeGaps = records.filter((r) => r.reason !== 'reserved_slot' && r.reason !== 'reserved_terminal_slot');
      const adjacentGap = activeGaps.find((g) => g.endSequence !== null && g.endSequence === startSequence - 1 && g.reason === reason);
      if (adjacentGap && endSequence !== null) {
        await gapStore.put({
          ...adjacentGap,
          endSequence,
          timestamp: Date.now(),
        });
        return;
      }

      await gapStore.put({
        id: ordinarySlot.id,
        sessionId,
        producerId,
        startSequence,
        endSequence,
        reason,
        isTerminal: false,
        timestamp: Date.now(),
      });
    } else {
      // Ordinary slots saturated -> write terminal open-ended gap
      const terminalId = `${sessionId}:${producerId}:reserved:terminal`;
      await gapStore.put({
        id: terminalId,
        sessionId,
        producerId,
        startSequence,
        endSequence: null,
        reason: `TERMINAL_GAP:${reason}`,
        isTerminal: true,
        timestamp: Date.now(),
      });
    }
  }

  async appendEvent(event: TraceEvent): Promise<void> {
    await this.appendEvents([event]);
  }

  async appendEvents(events: TraceEvent[]): Promise<void> {
    if (events.length === 0) return;

    // Group events by (sessionId, producerId) so cross-producer batches are handled safely
    const groups = new Map<string, TraceEvent[]>();
    for (const ev of events) {
      const key = `${ev.metadata.sessionId}:${ev.metadata.producerId}`;
      const group = groups.get(key);
      if (group) {
        group.push(ev);
      } else {
        groups.set(key, [ev]);
      }
    }

    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await runTransaction(db, 'rw', ['events', 'producerWatermarks', 'gapJournal'], async () => {
        const eventStore = db.dexie.table<TraceEvent, string>('events');
        const watermarkStore = db.dexie.table<ProducerWatermark, string>('producerWatermarks');
        const gapStore = db.dexie.table<GapRecord, string>('gapJournal');

        for (const [, producerEvents] of groups) {
          const sessionId = producerEvents[0]!.metadata.sessionId;
          const producerId = producerEvents[0]!.metadata.producerId;
          const watermarkId = `${sessionId}:${producerId}`;

          let currentWatermark: ProducerWatermark = (await watermarkStore.get(watermarkId)) || {
            id: watermarkId,
            sessionId,
            producerId,
            nextSequence: 0,
          };

          // Sort in ascending sequence order for deterministic processing
          producerEvents.sort((a, b) => a.metadata.producerSequence - b.metadata.producerSequence);

          for (const event of producerEvents) {
            const seq = event.metadata.producerSequence;
            const existing = await eventStore.get(event.id);

            if (existing) {
              // Primary key collision -> perform canonical conflict detection
              const existingHash = canonicalHash(existing.payload);
              const incomingHash = canonicalHash(event.payload);
              if (existingHash !== incomingHash) {
                throw newIntegrityFailureError(event.id);
              }
              // Equal content -> idempotent duplicate, no-op
              if (seq === currentWatermark.nextSequence) {
                currentWatermark.nextSequence = seq + 1;
              }
              continue;
            }

            if (seq < currentWatermark.nextSequence) {
              // Sequence already in past, check if exists under another id or was skipped
              try {
                await eventStore.add(event);
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  const stored = await eventStore.get(event.id);
                  if (stored && canonicalHash(stored.payload) !== canonicalHash(event.payload)) {
                    const error: any = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${event.id}`);
                    error.code = 'INTEGRITY_FAILURE';
                    throw error;
                  }
                }
              }
              continue;
            }

            if (seq === currentWatermark.nextSequence) {
              try {
                await eventStore.add(event);
                currentWatermark.nextSequence = seq + 1;
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  const stored = await eventStore.get(event.id);
                  if (stored && canonicalHash(stored.payload) !== canonicalHash(event.payload)) {
                    const error: any = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${event.id}`);
                    error.code = 'INTEGRITY_FAILURE';
                    throw error;
                  }
                  currentWatermark.nextSequence = seq + 1;
                } else if (err.name === 'QuotaExceededError') {
                  await this.recordGapInTransaction(gapStore, sessionId, producerId, seq, seq, 'QuotaExceededError');
                  currentWatermark.nextSequence = seq + 1;
                } else {
                  throw err;
                }
              }
            } else {
              // seq > nextSequence (out of order delivery)
              try {
                await eventStore.add(event);
                // Watermark never advances over a missing sequence
              } catch (err: any) {
                if (err.name === 'ConstraintError') {
                  const stored = await eventStore.get(event.id);
                  if (stored && canonicalHash(stored.payload) !== canonicalHash(event.payload)) {
                    const error: any = new Error(`INTEGRITY_FAILURE: Conflicting content for event ${event.id}`);
                    error.code = 'INTEGRITY_FAILURE';
                    throw error;
                  }
                } else if (err.name === 'QuotaExceededError') {
                  await this.recordGapInTransaction(gapStore, sessionId, producerId, currentWatermark.nextSequence, seq, 'QuotaExceededError');
                } else {
                  throw err;
                }
              }
            }
          }

          await watermarkStore.put(currentWatermark);
        }
      });
    } finally {
      db.close();
    }
  }

  async getEventsBySession(sessionId: string): Promise<TraceEvent[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      return await runTransaction(db, 'r', ['events'], async () => {
        const store = db.dexie.table('events');
        return (await store.where('metadata.sessionId').equals(sessionId).toArray()) as TraceEvent[];
      });
    } finally {
      db.close();
    }
  }

  async getWatermark(sessionId: string, producerId: string): Promise<ProducerWatermark> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      return await runTransaction(db, 'r', ['producerWatermarks'], async () => {
        const watermarkStore = db.dexie.table('producerWatermarks');
        const watermarkId = `${sessionId}:${producerId}`;
        const watermark = await watermarkStore.get(watermarkId);
        return watermark || { id: watermarkId, sessionId, producerId, nextSequence: 0 };
      });
    } finally {
      db.close();
    }
  }

  async getGapsBySession(sessionId: string): Promise<GapRecord[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      return await runTransaction(db, 'r', ['gapJournal'], async () => {
        const store = db.dexie.table('gapJournal');
        const records = await store.where('sessionId').equals(sessionId).toArray();
        return records.filter((r: GapRecord) => r.reason !== 'reserved_slot' && r.reason !== 'reserved_terminal_slot');
      });
    } finally {
      db.close();
    }
  }
}
