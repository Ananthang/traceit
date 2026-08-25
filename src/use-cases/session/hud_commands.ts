import type { SessionClockUseCase } from '../evidence/session_clock';

export interface SessionRepository {
  createSession?(session: any): Promise<void>;
  getActiveSession?(): Promise<any>;
  getSession(id: string): Promise<any>;
  updateSessionStatus(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<any[]>;
  clearActiveSession?(): Promise<void>;
}

export interface EventRepository {
  appendEvent(event: any): Promise<void>;
}

export interface MarkerRecord {
  id: string;
  sessionId: string;
  sessionOffset: number;
  label: string;
  createdAt: number;
  revision: number;
}

export interface MarkerRepository {
  saveMarker?(marker: MarkerRecord): Promise<void>;
  getMarkers?(sessionId: string): Promise<MarkerRecord[]>;
  updateMarker?(marker: MarkerRecord): Promise<void>;
  deleteMarker?(id: string): Promise<void>;
}

export class PauseCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(): Promise<boolean> {
    try {
      if (this.clock.isPaused()) return true;
      await this.clock.pause();

      const offscreenOk = await new Promise<boolean>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve(true);
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_PAUSE' }, () => {
            if (chrome.runtime.lastError) {
              resolve(false);
            } else {
              resolve(true);
            }
          });
        } catch {
          resolve(false);
        }
      });

      return offscreenOk;
    } catch {
      return false;
    }
  }
}

export class ResumeCaptureUseCase {
  constructor(private clock: SessionClockUseCase) {}

  async execute(): Promise<boolean> {
    try {
      if (!this.clock.isPaused()) return true;
      await this.clock.resume();

      const offscreenOk = await new Promise<boolean>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve(true);
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'TRACET_OFFSCREEN_RESUME' }, () => {
            if (chrome.runtime.lastError) {
              resolve(false);
            } else {
              resolve(true);
            }
          });
        } catch {
          resolve(false);
        }
      });

      return offscreenOk;
    } catch {
      return false;
    }
  }
}

export class StopCaptureUseCase {
  constructor(
    _clock: SessionClockUseCase,
    private repository: SessionRepository
  ) {}

  async execute(sessionId: string, reason = 'user_stopped'): Promise<boolean> {
    try {
      // 0. Check existing session status (CAS check / idempotency)
      if (this.repository.getSession) {
        try {
          const current = await this.repository.getSession(sessionId);
          if (current && (current.status === 'stopped' || current.status === 'completed' || current.status === 'failed')) {
            return true;
          }
        } catch {
          // ignore
        }
      }

      // 1. Durably set status to stopping (persist-first intent)
      await this.repository.updateSessionStatus(sessionId, 'stopping', reason);

      // 1.1 Register Chrome alarm for recovery in case worker is suspended during drain
      if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.create) {
        try {
          chrome.alarms.create(`tracet_finalize_${sessionId}`, { delayInMinutes: 1 });
        } catch {
          // ignore
        }
      }

      // 2. Teardown / drain offscreen media
      const offscreenResult = await new Promise<{ success: boolean; error?: string }>((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          resolve({ success: true });
          return;
        }
        try {
          chrome.runtime.sendMessage({ type: 'STOP_OFFSCREEN_CAPTURE' }, (res) => {
            if (chrome.runtime.lastError) {
              resolve({
                success: false,
                error: chrome.runtime.lastError.message ?? 'OFFSCREEN_STOP_NO_RESPONSE',
              });
            } else {
              resolve(res || { success: true });
            }
          });
        } catch (err) {
          resolve({
            success: false,
            error: err instanceof Error ? err.message : 'OFFSCREEN_STOP_EXCEPTION',
          });
        }
      });

      // 3. Determine terminal state & reason
      const terminalStatus = offscreenResult.success ? 'stopped' : 'partial';
      const terminalReason = offscreenResult.success
        ? reason
        : (offscreenResult.error ?? 'Media drain failed');

      // 4. Durably set terminal status
      await this.repository.updateSessionStatus(sessionId, terminalStatus, terminalReason);

      // 4.1 Clear active session record if repository supports it
      if (this.repository.clearActiveSession) {
        try {
          await this.repository.clearActiveSession();
        } catch {
          // ignore
        }
      }

      // 4.2 Clear recovery alarm
      if (typeof chrome !== 'undefined' && chrome.alarms && chrome.alarms.clear) {
        try {
          chrome.alarms.clear(`tracet_finalize_${sessionId}`);
        } catch {
          // ignore
        }
      }

      // 5. Open Review workspace using absolute extension URL
      if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
        const relativePath = `assets/workspace.html#/review/${sessionId}`;
        const absoluteUrl = chrome.runtime && chrome.runtime.getURL
          ? chrome.runtime.getURL(relativePath)
          : relativePath;
        chrome.tabs.create({ url: absoluteUrl });
      }

      return true;
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown failure';
      try {
        await this.repository.updateSessionStatus(sessionId, 'failed', errorMsg);
      } catch {
        // ignore
      }
      return false;
    }
  }
}

export class AddMarkerUseCase {
  private producerSequence = 0;
  private producerId = `hud_marker_${crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : 'producer'}`;

  constructor(
    private clock: SessionClockUseCase,
    private eventRepo?: EventRepository,
    private markerRepo?: MarkerRepository,
    private interactionUseCase?: any
  ) {}

  async execute(sessionId: string, note?: string): Promise<boolean> {
    try {
      const sequence = this.producerSequence++;
      const metadata = this.clock.stamp(sessionId, this.producerId, sequence, 'marker');
      const boundedNote = note ? note.substring(0, 500) : 'Marker';

      if (this.interactionUseCase && typeof this.interactionUseCase.recordMarker === 'function') {
        await this.interactionUseCase.recordMarker(sessionId, this.producerId, sequence, { note: boundedNote });
      } else if (this.eventRepo) {
        const markerEvent = {
          id: `${sessionId}:${this.producerId}:${sequence}`,
          type: 'marker',
          metadata: {
            sessionId,
            calibrationId: metadata.calibrationId,
            sourceEpoch: metadata.sourceEpoch,
            eventType: 'marker',
            sessionOffset: metadata.sessionOffset,
            producerId: this.producerId,
            producerSequence: sequence,
          },
          payload: { note: boundedNote },
        };
        await this.eventRepo.appendEvent(markerEvent);
      }

      if (this.markerRepo && typeof this.markerRepo.saveMarker === 'function') {
        const markerRecord: MarkerRecord = {
          id: crypto.randomUUID(),
          sessionId,
          sessionOffset: metadata.sessionOffset,
          label: boundedNote,
          createdAt: metadata.sourceEpoch || Date.now(),
          revision: 1,
        };
        await this.markerRepo.saveMarker(markerRecord);
      }

      return true;
    } catch {
      return false;
    }
  }
}

export class RenameMarkerUseCase {
  constructor(private markerRepo: MarkerRepository) {}

  async execute(marker: MarkerRecord, newLabel: string): Promise<boolean> {
    try {
      if (!this.markerRepo.updateMarker) return false;
      const updated: MarkerRecord = {
        ...marker,
        label: newLabel.substring(0, 500),
        revision: marker.revision + 1,
      };
      await this.markerRepo.updateMarker(updated);
      return true;
    } catch {
      return false;
    }
  }
}

export class RemoveMarkerUseCase {
  constructor(private markerRepo: MarkerRepository) {}

  async execute(markerId: string): Promise<boolean> {
    try {
      if (!this.markerRepo.deleteMarker) return false;
      await this.markerRepo.deleteMarker(markerId);
      return true;
    } catch {
      return false;
    }
  }
}
