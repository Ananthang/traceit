import { describe, test, expect, vi, beforeEach } from 'vitest';
import { RecordConsoleEventUseCase } from '../../../../src/use-cases/evidence/record_console_event';
import type { IndexedDBEventRepository } from '../../../../src/infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from '../../../../src/use-cases/evidence/session_clock';

describe('RecordConsoleEventUseCase', () => {
  let eventRepository: IndexedDBEventRepository;
  let sessionClock: SessionClockUseCase;
  let useCase: RecordConsoleEventUseCase;

  beforeEach(() => {
    eventRepository = {
      appendEvent: vi.fn(async () => {})
    } as unknown as IndexedDBEventRepository;

    sessionClock = {
      stamp: vi.fn(() => ({ sessionOffset: 12345 }))
    } as unknown as SessionClockUseCase;

    useCase = new RecordConsoleEventUseCase(eventRepository, sessionClock);
  });

  test('appends a console event with clock metadata', async () => {
    const payload = {
      level: 'log' as const,
      args: [{ type: 'string' as const, value: 'test' }],
      context: { available: false }
    };

    await useCase.execute('session-1', 'producer-1', 1, payload);

    expect(sessionClock.stamp).toHaveBeenCalled();
    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      type: 'console',
      payload,
      metadata: expect.objectContaining({
        sessionId: 'session-1',
        sessionOffset: 12345,
        producerId: 'producer-1',
        producerSequence: 1,
        eventType: 'console'
      })
    }));
  });
});
