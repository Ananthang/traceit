import type { CaptureHealthSummary, StreamHealth } from '../../domain/session/projection';
import type { TraceEvent } from '../../domain/evidence/events/model';
import type { MonotonicMilliseconds } from '../../domain/evidence/clock/model';
import type { StreamHealthRepository, StreamHealthRecord } from '../../infrastructure/persistence/indexeddb/stream_health_repository';
import { IndexedDBStreamHealthRepository } from '../../infrastructure/persistence/indexeddb/stream_health_repository';

export const HEALTH_TRANSITION_TIMEOUT_MS = 5000;

export interface HealthTrackerOptions {
  timeoutMs?: number;
  repository?: StreamHealthRepository;
  sessionId?: string;
}

export class HealthTracker {
  private streams: Map<string, StreamHealth> = new Map();
  private subscribers: Set<(health: CaptureHealthSummary) => void> = new Set();
  private timers: Map<string, any> = new Map();
  private lastEventWatermarks: Map<string, number> = new Map();
  private isPaused = false;
  private sequence = 0;
  private repository: StreamHealthRepository;
  private sessionId: string;
  private timeoutMs: number;

  constructor(
    private clockPort: { getMonotonicTime: () => MonotonicMilliseconds },
    private broadcast: (message: any) => void,
    options?: HealthTrackerOptions | StreamHealthRepository,
    sessionId?: string
  ) {
    if (options && 'recordTransition' in options) {
      this.repository = options;
      this.sessionId = sessionId || 'default';
      this.timeoutMs = HEALTH_TRANSITION_TIMEOUT_MS;
    } else {
      const opts = options;
      this.repository = opts?.repository ?? new IndexedDBStreamHealthRepository();
      this.sessionId = opts?.sessionId || sessionId || 'default';
      this.timeoutMs = opts?.timeoutMs ?? HEALTH_TRANSITION_TIMEOUT_MS;
    }
  }

  public setSessionId(sessionId: string): void {
    this.sessionId = sessionId;
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public async restoreFromRepository(sessionId: string): Promise<void> {
    this.sessionId = sessionId;
    try {
      const records = await this.repository.getStreamHealth(sessionId);
      if (records.length > 0) {
        this.streams.clear();
        for (const record of records) {
          this.streams.set(record.streamId, {
            streamId: record.streamId,
            status: record.status,
            lastEventTimeMs: record.lastEventTimeMs,
            failureCause: record.failureCause,
          });
          if (record.lastEventTimeMs !== null) {
            this.lastEventWatermarks.set(record.streamId, record.lastEventTimeMs);
          }
        }
        this.emit();
      }
    } catch {
      // Ignore repository error on restore
    }
  }

  public initializeStreams(streamIds: string[], sessionId?: string): void {
    if (sessionId) {
      this.sessionId = sessionId;
    }
    this.streams.clear();
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
    this.lastEventWatermarks.clear();

    for (const id of streamIds) {
      this.streams.set(id, {
        streamId: id,
        status: 'not_started',
        lastEventTimeMs: null,
      });
      this.resetTimeout(id, this.timeoutMs);
    }
    this.emit();
    this.persistAllTransitions();
  }

  public recordEvent(streamId: string, _event?: TraceEvent, monotonicNow?: number): void {
    let health = this.streams.get(streamId);
    if (!health) {
      health = { streamId, status: 'not_started', lastEventTimeMs: null };
      this.streams.set(streamId, health);
    }

    // AC-7.3 / AC-7.7 / 4-22: Do not transition out of stopped (a terminal state)
    if (health.status === 'stopped') {
      return;
    }

    const previousStatus = health.status;
    const now = monotonicNow ?? this.clockPort.getMonotonicTime();
    health.lastEventTimeMs = now;
    this.lastEventWatermarks.set(streamId, now);
    health.status = 'healthy';
    health.failureCause = undefined;

    // Reset heartbeat timeout
    this.resetTimeout(streamId, this.timeoutMs);

    if (previousStatus !== 'healthy') {
      this.emit();
      this.persistTransition(health);
    }
  }

  public recordFailure(streamId: string, cause: string): void {
    let health = this.streams.get(streamId);
    if (!health) {
      health = { streamId, status: 'not_started', lastEventTimeMs: null };
      this.streams.set(streamId, health);
    }

    if (health.status !== 'stopped') {
      health.status = 'degraded';
      health.failureCause = cause;
      this.emit();
      this.persistTransition(health, cause);
    }
  }

  public markStopped(streamId: string, cause?: string): void {
    let health = this.streams.get(streamId);
    if (!health) {
      health = { streamId, status: 'not_started', lastEventTimeMs: null };
      this.streams.set(streamId, health);
    }

    if (this.timers.has(streamId)) {
      clearTimeout(this.timers.get(streamId));
      this.timers.delete(streamId);
    }

    health.status = 'stopped';
    health.failureCause = cause;
    this.emit();
    this.persistTransition(health, cause);
  }

  private resetTimeout(streamId: string, timeoutMs: number): void {
    if (this.timers.has(streamId)) {
      clearTimeout(this.timers.get(streamId));
    }

    const timer = setTimeout(() => {
      if (this.isPaused) {
        // Legitimate pause: re-arm timeout rather than marking degraded
        this.resetTimeout(streamId, timeoutMs);
        return;
      }
      const health = this.streams.get(streamId);
      if (!health || health.status === 'stopped') {
        return;
      }
      const lastWatermark = this.lastEventWatermarks.get(streamId);
      const currentMonotonic = this.clockPort.getMonotonicTime();
      if (lastWatermark !== undefined && currentMonotonic - lastWatermark < timeoutMs) {
        this.resetTimeout(streamId, timeoutMs - (currentMonotonic - lastWatermark));
        return;
      }
      const cause = health.status === 'not_started' 
        ? 'Stream failed to produce initial event within timeout'
        : 'No events received recently';
      this.recordFailure(streamId, cause);
    }, timeoutMs);

    this.timers.set(streamId, timer);
  }

  public getSummary(): CaptureHealthSummary {
    const streamArray = Array.from(this.streams.values());
    const hasDegraded = streamArray.some((s) => s.status === 'degraded');
    const isHealthy =
      streamArray.length > 0 &&
      !hasDegraded &&
      streamArray.every((s) => s.status === 'healthy' || s.status === 'stopped' || s.status === 'not_started');

    return {
      isHealthy,
      streams: streamArray,
    };
  }

  public subscribe(fn: (health: CaptureHealthSummary) => void): () => void {
    this.subscribers.add(fn);
    return () => this.subscribers.delete(fn);
  }

  private emit(): void {
    const summary = this.getSummary();
    for (const fn of this.subscribers) {
      fn(summary);
    }
    this.broadcast({ type: 'TRACET_HUD_HEALTH_UPDATE', health: summary });
    this.broadcast({ type: 'TRACET_HUD_STATE_UPDATE', payload: { health: summary } });
  }

  private persistTransition(health: StreamHealth, causeCode?: string): void {
    const record: StreamHealthRecord = {
      id: `${this.sessionId}:${health.streamId}`,
      sessionId: this.sessionId,
      streamId: health.streamId,
      status: health.status,
      lastEventTimeMs: health.lastEventTimeMs,
      failureCause: health.failureCause,
      causeCode: causeCode ?? health.failureCause,
      interval: this.timeoutMs,
      sequence: ++this.sequence,
      revision: 1,
      updatedAt: Date.now(),
    };
    void this.repository.recordTransition(record).catch(() => {
      // Non-blocking persistence error handling
    });
  }

  private persistAllTransitions(): void {
    for (const health of this.streams.values()) {
      this.persistTransition(health);
    }
  }
}

