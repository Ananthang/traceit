import type { UserActionPayload, NavigationPayload, MarkerPayload } from '../../domain/evidence/events/user_interaction';
import type { TraceEvent } from '../../domain/evidence/events/model';
import type { EventType } from '../../domain/evidence/clock/model';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from './session_clock';

export class RecordInteractionEventsUseCase {
  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async recordAction(sessionId: string, producerId: string, sequence: number, payload: UserActionPayload): Promise<void> {
    await this.append(sessionId, producerId, sequence, 'action', payload);
  }

  async recordNavigation(sessionId: string, producerId: string, sequence: number, payload: NavigationPayload): Promise<void> {
    await this.append(sessionId, producerId, sequence, 'navigation', payload);
  }

  async recordMarker(sessionId: string, producerId: string, sequence: number, payload: MarkerPayload): Promise<void> {
    await this.append(sessionId, producerId, sequence, 'marker', payload);
  }

  private async append(sessionId: string, producerId: string, sequence: number, type: EventType, payload: any) {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, type);

    const event: TraceEvent = {
      id: `${sessionId}:${producerId}:${sequence}`,
      type,
      metadata: {
        sessionId,
        sessionOffset: recordMeta.sessionOffset,
        producerId,
        producerSequence: sequence,
        calibrationId: recordMeta.calibrationId,
        sourceEpoch: recordMeta.sourceEpoch,
        eventType: recordMeta.eventType ?? type,
      },
      payload
    } as unknown as TraceEvent;

    await this.eventRepository.appendEvent(event);
  }
}
