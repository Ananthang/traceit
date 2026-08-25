import { describe, test, expect, vi, beforeEach } from 'vitest';
import { RecordMediaChunkUseCase } from '../../../../src/use-cases/evidence/record_media_chunk';
import type { IndexedDBEventRepository } from '../../../../src/infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from '../../../../src/use-cases/evidence/session_clock';

describe('RecordMediaChunkUseCase', () => {
  let eventRepository: IndexedDBEventRepository;
  let sessionClock: SessionClockUseCase;
  let useCase: RecordMediaChunkUseCase;

  beforeEach(() => {
    eventRepository = {
      appendEvent: vi.fn(async () => {})
    } as unknown as IndexedDBEventRepository;

    sessionClock = {
      stamp: vi.fn(() => ({ sessionOffset: 12345 }))
    } as unknown as SessionClockUseCase;

    useCase = new RecordMediaChunkUseCase(eventRepository, sessionClock);
  });

  test('appends a media chunk event', async () => {
    await useCase.execute('sess-1', 'prod-1', {
      chunkId: 'chunk-1',
      sequence: 0,
      startTime: 100,
      endTime: 200,
      byteLength: 1024,
      checksum: 'abcdef'
    });

    expect(sessionClock.stamp).toHaveBeenCalled();
    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      type: 'media_chunk',
      payload: expect.objectContaining({
        chunkId: 'chunk-1',
        sequence: 0,
        startTime: 12245,
        endTime: 12345,
        byteLength: 1024,
        checksum: 'abcdef'
      }),
      metadata: expect.objectContaining({
        sessionId: 'sess-1',
        sessionOffset: 12345,
        producerId: 'prod-1',
        producerSequence: 0
      })
    }));
  });
});
