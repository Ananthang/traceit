import type { CaptureSourceType } from '../ports/source_selection_port';

export interface CurrentSession {
  id: string;
  sourceType: CaptureSourceType;
  startedAt: number;
  limits: { maxDurationMs: number, maxStorageBytes: number };
  status?: 'recording' | 'stopping' | 'ready' | 'partial' | 'failed';
  stopReason?: string;
}

export type StreamStatus = 'healthy' | 'degraded' | 'stopped' | 'not_started';

export interface StreamHealth {
  streamId: string; // 'console' | 'network' | 'action' | 'media' | etc.
  status: StreamStatus;
  lastEventTimeMs: number | null;
  failureCause?: string | undefined;
}

export interface CaptureHealthSummary {
  isHealthy: boolean;
  streams: StreamHealth[];
}

export interface CaptureStateProjection {
  session: CurrentSession | null;
  health: CaptureHealthSummary | null;
}
