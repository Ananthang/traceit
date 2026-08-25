import type { MediaChunkMetadata, MediaChunkEvent } from '../../domain/evidence/media';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { SessionClockUseCase } from './session_clock';

export class RecordMediaChunkUseCase {
  constructor(
    private eventRepository: IndexedDBEventRepository,
    private sessionClock: SessionClockUseCase
  ) {}

  async execute(sessionId: string, producerId: string, metadata: MediaChunkMetadata): Promise<void> {
    const recordMeta = this.sessionClock.stamp(sessionId, producerId, metadata.sequence, 'media');
    const monotonicTime = recordMeta.sessionOffset;

    // Do not mutate the input metadata object (AC-15.1 / Finding 4-12)
    const duration = metadata.endTime - metadata.startTime;
    const calibratedMetadata: MediaChunkMetadata & {
      originalStartTime?: number;
      originalEndTime?: number;
    } = {
      ...metadata,
      startTime: monotonicTime - duration,
      endTime: monotonicTime,
      originalStartTime: metadata.startTime,
      originalEndTime: metadata.endTime
    };

    const event: MediaChunkEvent = {
      id: `${sessionId}:${producerId}:${metadata.sequence}`,
      type: 'media_chunk',
      metadata: {
        sessionId,
        sessionOffset: monotonicTime,
        producerId,
        producerSequence: metadata.sequence,
        calibrationId: recordMeta.calibrationId,
        sourceEpoch: recordMeta.sourceEpoch,
        eventType: recordMeta.eventType ?? 'media'
      },
      payload: calibratedMetadata
    };

    await this.eventRepository.appendEvent(event); // Cast as TraceEvent
  }
}
