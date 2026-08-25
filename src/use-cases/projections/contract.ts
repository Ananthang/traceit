import type { CaptureSourceType } from '../../domain/ports/source_selection_port';
import type { CurrentSession, StreamHealth, CaptureHealthSummary, CaptureStateProjection } from '../../domain/session/projection';
import type { TraceEvent } from '../../domain/evidence/events/model';

export const PROJECTION_CONTRACT_OWNER = 'reserved-for-story-1.2';
export const STORY_OWNER = 'story-1.22';

export interface ActiveSessionProjection {
  session: CurrentSession | null;
  health: CaptureHealthSummary | null;
  elapsedMs: number;
}

export interface MediaMetadata {
  chunkCount: number;
  totalBytes: number;
  durationMs: number;
  mimeType: string;
}

export interface ReviewProjection {
  session: CurrentSession;
  events: TraceEvent[];
  health: CaptureHealthSummary;
  mediaMetadata?: MediaMetadata | undefined;
  markers: Array<{ id: string; timestamp: number; label: string }>;
  clockOffsetMs: number;
}

export type { CurrentSession, StreamHealth, CaptureHealthSummary, CaptureStateProjection, TraceEvent, CaptureSourceType };
