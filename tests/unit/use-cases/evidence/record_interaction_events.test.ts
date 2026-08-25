import { describe, test, expect, vi, beforeEach } from 'vitest';
import { RecordInteractionEventsUseCase } from '../../../../src/use-cases/evidence/record_interaction_events';
import type { IndexedDBEventRepository } from '../../../../src/infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from '../../../../src/use-cases/evidence/session_clock';

describe('RecordInteractionEventsUseCase', () => {
  let eventRepository: IndexedDBEventRepository;
  let sessionClock: SessionClockUseCase;
  let useCase: RecordInteractionEventsUseCase;

  beforeEach(() => {
    eventRepository = {
      appendEvent: vi.fn(async () => {})
    } as unknown as IndexedDBEventRepository;

    sessionClock = {
      stamp: vi.fn((_sessionId, _producerId, _seq, type) => ({
        sessionOffset: 12345,
        calibrationId: 'calib-1',
        sourceEpoch: 1700000000000,
        eventType: type
      }))
    } as unknown as SessionClockUseCase;

    useCase = new RecordInteractionEventsUseCase(eventRepository, sessionClock);
  });

  test('AC-14.1/AC-17.1 records action event with exact metadata and payload', async () => {
    await useCase.recordAction('sess-1', 'prod-1', 1, { action: 'click', target: { nodeName: 'BUTTON' } });
    
    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      id: 'sess-1:prod-1:1',
      type: 'action',
      payload: { action: 'click', target: { nodeName: 'BUTTON' } },
      metadata: expect.objectContaining({
        sessionId: 'sess-1',
        sessionOffset: 12345,
        producerId: 'prod-1',
        producerSequence: 1,
        calibrationId: 'calib-1',
        sourceEpoch: 1700000000000,
        eventType: 'action'
      })
    }));
  });

  test('AC-17.2 enforces deterministic identity for idempotent replay', async () => {
    await useCase.recordAction('sess-1', 'prod-1', 5, { action: 'scroll',   });
    await useCase.recordAction('sess-1', 'prod-1', 5, { action: 'scroll',   });

    expect(eventRepository.appendEvent).toHaveBeenCalledTimes(2);
    const calls = vi.mocked(eventRepository.appendEvent).mock.calls;
    expect(calls[0]![0].id).toBe('sess-1:prod-1:5');
    expect(calls[1]![0].id).toBe('sess-1:prod-1:5');
    expect(calls[0]![0].id).toBe(calls[1]![0].id);
  });

  test('AC-17.3 records navigation event', async () => {
    await useCase.recordNavigation('sess-1', 'prod-nav', 0, {
      navigationType: 'pushState',
      url: 'https://example.com/checkout'
    });

    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      id: 'sess-1:prod-nav:0',
      type: 'navigation',
      payload: expect.objectContaining({
        url: 'https://example.com/checkout'
      }),
      metadata: expect.objectContaining({
        sessionId: 'sess-1',
        producerId: 'prod-nav',
        producerSequence: 0
      })
    }));
  });

  test('AC-17.4 records marker event', async () => {
    await useCase.recordMarker('sess-1', 'prod-marker', 2, {
      note: 'Bug repro point: clicked checkout and encountered error'
    });

    expect(eventRepository.appendEvent).toHaveBeenCalledWith(expect.objectContaining({
      id: 'sess-1:prod-marker:2',
      type: 'marker',
      payload: expect.objectContaining({
        note: 'Bug repro point: clicked checkout and encountered error'
      }),
      metadata: expect.objectContaining({
        sessionId: 'sess-1',
        producerId: 'prod-marker',
        producerSequence: 2
      })
    }));
  });

  test('AC-17.5 supports multi-producer sequence separation', async () => {
    await useCase.recordAction('sess-1', 'prod-actions', 0, { action: 'click', target: { nodeName: 'A' } });
    await useCase.recordNavigation('sess-1', 'prod-nav', 0, { navigationType: 'pushState', url: 'https://example.com/#top' });

    const calls = vi.mocked(eventRepository.appendEvent).mock.calls;
    expect(calls[0]![0].id).toBe('sess-1:prod-actions:0');
    expect(calls[1]![0].id).toBe('sess-1:prod-nav:0');
    expect(calls[0]![0].id).not.toBe(calls[1]![0].id);
  });
});
