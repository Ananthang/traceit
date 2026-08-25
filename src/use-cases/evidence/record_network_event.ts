import type { NetworkEventPayload, NetworkEvent } from '../../domain/evidence/events/network';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from './session_clock';
import { MAX_SESSION_BODY_SIZE } from '../../policy/network';

export class RecordNetworkEventUseCase {
  private sessionBodyTotals: Map<string, number> = new Map();

  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async execute(sessionId: string, producerId: string, sequence: number, payload: NetworkEventPayload): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, sequence, 'network');
    const monotonicTime = recordMeta.sessionOffset;

    // Check body budget
    let currentTotal = this.sessionBodyTotals.get(sessionId) || 0;
    const reqSize = payload.requestBody?.size || 0;
    const resSize = payload.responseBody?.size || 0;
    
    if (currentTotal + reqSize + resSize > MAX_SESSION_BODY_SIZE) {
      if (payload.requestBody && payload.requestBody.status === 'available') {
        payload.requestBody.status = 'excluded';
        payload.requestBody.reason = 'session_budget_exceeded';
        payload.requestBody.data = undefined;
        payload.requestBody.size = 0;
      }
      if (payload.responseBody && payload.responseBody.status === 'available') {
        payload.responseBody.status = 'excluded';
        payload.responseBody.reason = 'session_budget_exceeded';
        payload.responseBody.data = undefined;
        payload.responseBody.size = 0;
      }
    } else {
      this.sessionBodyTotals.set(sessionId, currentTotal + reqSize + resSize);
    }

    const event: NetworkEvent = {
      id: crypto.randomUUID(),
      type: 'network',
      metadata: {
        sessionId,
        sessionOffset: monotonicTime,
        producerId,
        producerSequence: sequence,
        calibrationId: recordMeta.calibrationId,
        sourceEpoch: recordMeta.sourceEpoch,
        eventType: recordMeta.eventType
      },
      payload
    };

    await this.eventRepository.appendEvent(event);
  }
}
