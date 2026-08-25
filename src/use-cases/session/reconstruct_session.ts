import type { SessionRepository, CaptureSession } from './start_capture';
import type { SessionClockUseCase } from '../evidence/session_clock';
import type { IndexedDBEventRepository } from '../../infrastructure/persistence/indexeddb/event_repository';
import type { StopCaptureUseCase } from './hud_commands';

export interface OffscreenPort {
  hasDocument(): Promise<boolean>;
  pingDocument(): Promise<boolean>;
  closeDocument?(): Promise<void>;
  createDocument?(): Promise<void>;
}

export class ReconstructSessionUseCase {
  constructor(
    private sessionRepo: SessionRepository,
    private clock: SessionClockUseCase,
    private offscreenPort: OffscreenPort,
    _eventRepo?: IndexedDBEventRepository,
    private stopCaptureUseCase?: StopCaptureUseCase
  ) {}

  async execute(): Promise<CaptureSession | null> {
    // 1. Fetch active session
    const activeSession = await this.sessionRepo.getActiveSession();
    if (!activeSession) {
      return null;
    }

    // 2. Handle 'stopping' session pending finalization (Story 1.17 recovery)
    if (activeSession.status === 'stopping') {
      if (this.stopCaptureUseCase) {
        await this.stopCaptureUseCase.execute(activeSession.id);
      } else if (this.sessionRepo.updateSessionStatus) {
        await this.sessionRepo.updateSessionStatus(activeSession.id, 'ready', 'interrupted_stop_finalized');
      }
      return {
        ...activeSession,
        status: 'ready',
      };
    }

    // 3. Rehydrate clock
    await this.clock.initialize();

    // 4. Reconcile offscreen context
    let isOffscreenAlive = false;
    const hasOffscreen = await this.offscreenPort.hasDocument();
    if (hasOffscreen) {
      // Ping it to ensure it's still alive/recording
      isOffscreenAlive = await this.offscreenPort.pingDocument();
      if (!isOffscreenAlive) {
        // Stale / dead offscreen context: close stale context and attempt recreation
        if (this.offscreenPort.closeDocument) {
          try {
            await this.offscreenPort.closeDocument();
            if (this.offscreenPort.createDocument) {
              await this.offscreenPort.createDocument();
              isOffscreenAlive = await this.offscreenPort.pingDocument();
            }
          } catch {
            isOffscreenAlive = false;
          }
        }
        if (!isOffscreenAlive && this.sessionRepo.updateSessionStatus) {
          // Finalize session as partial when offscreen lost
          await this.sessionRepo.updateSessionStatus(activeSession.id, 'partial', 'offscreen_context_lost');
          activeSession.status = 'partial';
        }
      }
    } else {
      // Offscreen context missing while recording
      if (this.sessionRepo.updateSessionStatus && activeSession.status === 'recording') {
        if (this.offscreenPort.createDocument) {
          try {
            await this.offscreenPort.createDocument();
          } catch {
            await this.sessionRepo.updateSessionStatus(activeSession.id, 'partial', 'offscreen_context_lost');
            activeSession.status = 'partial';
          }
        }
      }
    }

    return activeSession;
  }
}
