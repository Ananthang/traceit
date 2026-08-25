import { describe, test, expect, vi, beforeEach } from 'vitest';
import { RecordNetworkEventUseCase } from '../../../../src/use-cases/evidence/record_network_event';
import type { IndexedDBEventRepository } from '../../../../src/infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from '../../../../src/use-cases/evidence/session_clock';
import type { NetworkEventPayload } from '../../../../src/domain/evidence/events/network';

describe('RecordNetworkEventUseCase', () => {
  let eventRepository: IndexedDBEventRepository;
  let sessionClock: SessionClockUseCase;
  let useCase: RecordNetworkEventUseCase;

  beforeEach(() => {
    eventRepository = {
      appendEvent: vi.fn(async () => {})
    } as unknown as IndexedDBEventRepository;

    sessionClock = {
      stamp: vi.fn(() => ({ sessionOffset: 12345 }))
    } as unknown as SessionClockUseCase;

    useCase = new RecordNetworkEventUseCase(eventRepository, sessionClock);
  });

  test('appends a network event with clock metadata', async () => {
    const payload: NetworkEventPayload = {
      api: 'fetch',
      method: 'GET',
      url: 'https://example.com',
      outcome: 'success',
      requestHeaders: [],
      responseHeaders: [],
      startTime: 100,
      endTime: 200
    };

    await useCase.execute('session-1', 'producer-1', 1, payload);

    expect(sessionClock.stamp).toHaveBeenCalled();
    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      type: 'network',
      payload,
      metadata: {
        sessionId: 'session-1',
        sessionOffset: 12345,
        producerId: 'producer-1',
        producerSequence: 1
      }
    }));
  });

  test('truncates bodies if session budget is exceeded', async () => {
    const payload1: NetworkEventPayload = {
      api: 'fetch',
      method: 'POST',
      url: 'https://example.com',
      outcome: 'success',
      requestHeaders: [],
      responseHeaders: [],
      startTime: 100,
      endTime: 200,
      requestBody: { status: 'available', size: 9 * 1024 * 1024, data: 'huge' } // 9 MiB
    };

    await useCase.execute('session-1', 'producer-1', 1, payload1);
    expect((eventRepository.appendEvent as any).mock.calls[0][0].payload.requestBody.status).toBe('available');

    const payload2: NetworkEventPayload = {
      api: 'fetch',
      method: 'POST',
      url: 'https://example.com',
      outcome: 'success',
      requestHeaders: [],
      responseHeaders: [],
      startTime: 100,
      endTime: 200,
      requestBody: { status: 'available', size: 2 * 1024 * 1024, data: 'large' } // 2 MiB, pushes over 10 MiB limit
    };

    await useCase.execute('session-1', 'producer-1', 2, payload2);
    // Budget exceeded: production excludes (not truncates) the body and drops the data.
    expect((eventRepository.appendEvent as any).mock.calls[1][0].payload.requestBody.status).toBe('excluded');
    expect((eventRepository.appendEvent as any).mock.calls[1][0].payload.requestBody.reason).toBe('session_budget_exceeded');
    expect((eventRepository.appendEvent as any).mock.calls[1][0].payload.requestBody.data).toBeUndefined();
  });
});
