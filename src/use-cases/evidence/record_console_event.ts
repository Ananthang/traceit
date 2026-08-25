import type { ConsoleEventPayload, TraceEvent } from '../../domain/evidence/events/model';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from './session_clock';

export class RecordConsoleEventUseCase {
  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async execute(sessionId: string, producerId: string, sequence: number, payload: ConsoleEventPayload): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, 'console');

    const event: TraceEvent = {
      id: `${sessionId}:${producerId}:${sequence}`,
      type: 'console',
      metadata: {
        sessionId,
        sessionOffset: recordMeta.sessionOffset,
        producerId,
        producerSequence: sequence,
        calibrationId: recordMeta.calibrationId,
        sourceEpoch: recordMeta.sourceEpoch,
        eventType: recordMeta.eventType ?? 'console'
      },
      payload
    };

    await this.eventRepository.appendEvent(event);
  }
}
