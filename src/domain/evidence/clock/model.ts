export type EpochMilliseconds = number; // UNIX epoch milliseconds
export type MonotonicMilliseconds = number; // High-resolution monotonic milliseconds
export type SessionOffsetMilliseconds = number; // Offset from session start excluding paused intervals

export type EventType = 'lifecycle' | 'marker' | 'action' | 'navigation' | 'console' | 'network' | 'media';

export interface ClockCalibration {
  id: string; // opaque calibration ID
  sourceEpoch: EpochMilliseconds;
  monotonicTime: MonotonicMilliseconds;
  sessionOffsetAtCalibration: SessionOffsetMilliseconds;
}

export interface SessionPauseBoundary {
  id: string;
  pausedAtOffset: SessionOffsetMilliseconds;
  resumedAtOffset: SessionOffsetMilliseconds | null; // null if currently paused
}

export interface RecordMetadata {
  sessionId: string;
  calibrationId: string;
  producerId: string;
  producerSequence: number;
  sourceEpoch: EpochMilliseconds;
  sessionOffset: SessionOffsetMilliseconds;
  eventType: EventType;
}
