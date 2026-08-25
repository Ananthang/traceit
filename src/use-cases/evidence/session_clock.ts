import type { ClockPort } from '../../domain/evidence/clock/port';
import type {
  ClockCalibration,
  SessionPauseBoundary,
  EpochMilliseconds,
  MonotonicMilliseconds,
  SessionOffsetMilliseconds,
} from '../../domain/evidence/clock/model';
import {
  type RecordMetadata,
  type EventType,
} from '../../domain/evidence/clock/model';

export class SessionClockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SessionClockError';
  }
}

export interface CalibrationRepository {
  saveCalibration(calibration: ClockCalibration): Promise<void>;
  getCalibrations(): Promise<ClockCalibration[]>;
  savePauseBoundary(boundary: SessionPauseBoundary): Promise<void>;
  getPauseBoundaries(): Promise<SessionPauseBoundary[]>;
}

export class SessionClockUseCase {
  private currentCalibration: ClockCalibration | null = null;
  private pauseBoundaries: SessionPauseBoundary[] = [];
  private lifecycleRevision: number = 0;
  
  constructor(
    private clockPort: ClockPort,
    private repository: CalibrationRepository
  ) {}

  getRevision(): number {
    return this.lifecycleRevision;
  }

  getCurrentEpoch(): EpochMilliseconds {
    return this.clockPort.getEpochTime();
  }

  getCurrentOffset(): SessionOffsetMilliseconds {
    if (!this.currentCalibration) {
      return 0;
    }
    try {
      return this.calculateOffset(this.clockPort.getMonotonicTime());
    } catch {
      return 0;
    }
  }

  async initialize(): Promise<void> {
    const existing = await this.repository.getCalibrations();
    if (existing.length > 0) {
      this.currentCalibration = existing[existing.length - 1] ?? null;
    } else {
      await this.recalibrate();
    }
    this.pauseBoundaries = await this.repository.getPauseBoundaries();
    this.lifecycleRevision = this.pauseBoundaries.length;
  }

  async recalibrate(): Promise<void> {
    const epoch = this.clockPort.getEpochTime();
    const monotonic = this.clockPort.getMonotonicTime();
    
    let currentOffset = 0;
    if (this.currentCalibration) {
       currentOffset = this.calculateOffset(monotonic);
    }
    
    const calibration: ClockCalibration = {
      id: crypto.randomUUID(),
      sourceEpoch: epoch,
      monotonicTime: monotonic,
      sessionOffsetAtCalibration: currentOffset
    };
    
    await this.repository.saveCalibration(calibration);
    this.currentCalibration = calibration;
  }
  
  private calculateOffset(monotonicNow: MonotonicMilliseconds): SessionOffsetMilliseconds {
    if (!this.currentCalibration) {
      throw new SessionClockError('Not calibrated');
    }
    
    if (this.isPaused()) {
      const last = this.pauseBoundaries.at(-1);
      if (!last) {
        throw new SessionClockError('PAUSE_BOUNDARY_MISSING');
      }
      return last.pausedAtOffset;
    }
    
    const deltaSinceCalibration = monotonicNow - this.currentCalibration.monotonicTime;
    // Prevent negative offset if monotonic clock goes backwards slightly (e.g., precision issues)
    return Math.max(0, this.currentCalibration.sessionOffsetAtCalibration + deltaSinceCalibration);
  }

  async pause(expectedRevision?: number, sessionId?: string): Promise<{ status: 'OK' | 'OK_NO_OP' | 'STALE' } | void> {
    if (this.isPaused()) {
      return { status: 'OK_NO_OP' }; 
    }
    if (expectedRevision !== undefined && expectedRevision !== this.lifecycleRevision) {
      return { status: 'STALE' };
    }
    this.lifecycleRevision++;
    const currentOffset = this.calculateOffset(this.clockPort.getMonotonicTime());
    const boundaryId = sessionId ? `${sessionId}:pause:${this.lifecycleRevision}` : crypto.randomUUID();
    const boundary: SessionPauseBoundary = {
      id: boundaryId,
      pausedAtOffset: currentOffset,
      resumedAtOffset: null
    };
    await this.repository.savePauseBoundary(boundary);
    this.pauseBoundaries.push(boundary);
    return { status: 'OK' };
  }

  async resume(expectedRevision?: number, sessionId?: string): Promise<{ status: 'OK' | 'OK_NO_OP' | 'STALE' } | void> {
    if (!this.isPaused()) {
      return { status: 'OK_NO_OP' };
    }
    if (expectedRevision !== undefined && expectedRevision !== this.lifecycleRevision) {
      return { status: 'STALE' };
    }
    const lastBoundary = this.pauseBoundaries.at(-1);
    if (!lastBoundary) {
      throw new SessionClockError('PAUSE_BOUNDARY_MISSING');
    }
    this.lifecycleRevision++;
    const offsetAtPause = lastBoundary.pausedAtOffset;
    
    const epoch = this.clockPort.getEpochTime();
    const monotonic = this.clockPort.getMonotonicTime();
    const calId = sessionId ? `${sessionId}:cal:${this.lifecycleRevision}` : crypto.randomUUID();
    
    const calibration: ClockCalibration = {
      id: calId,
      sourceEpoch: epoch,
      monotonicTime: monotonic,
      sessionOffsetAtCalibration: offsetAtPause
    };
    
    await this.repository.saveCalibration(calibration);
    this.currentCalibration = calibration;
    
    lastBoundary.resumedAtOffset = offsetAtPause;
    await this.repository.savePauseBoundary(lastBoundary);
    return { status: 'OK' };
  }
  
  isPaused(): boolean {
    if (this.pauseBoundaries.length === 0) return false;
    const last = this.pauseBoundaries.at(-1);
    return last !== undefined && last.resumedAtOffset === null;
  }
  
  stamp(sessionId: string, producerId: string, producerSequence: number, eventType: EventType): RecordMetadata {
    if (!this.currentCalibration) {
      throw new SessionClockError('Cannot stamp before calibration');
    }
    if (this.isPaused() && eventType !== 'lifecycle') {
      throw new SessionClockError('Cannot stamp non-lifecycle events while paused');
    }
    
    const epoch = this.clockPort.getEpochTime();
    const monotonic = this.clockPort.getMonotonicTime();
    const offset = this.calculateOffset(monotonic);
    
    return {
      sessionId,
      calibrationId: this.currentCalibration.id,
      producerId,
      producerSequence,
      sourceEpoch: epoch,
      sessionOffset: offset,
      eventType
    };
  }
}

