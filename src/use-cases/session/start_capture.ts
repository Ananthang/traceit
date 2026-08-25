import type { CaptureSourceType, SourceSelectionRequest } from '../../domain/ports/source_selection_port';
import type { ManageConsentUseCase } from '../consent/manage_consent';
import type { RecorderPort } from '../../domain/ports/recorder_port';
import type { CheckReadinessUseCase } from '../readiness/check_readiness';
import type { SessionClockUseCase } from '../evidence/session_clock';
import type { SettingsRepository} from '../../policy/limits';
import { type SafetyLimits, DEFAULT_LIMITS } from '../../policy/limits';

export type StartCaptureOutcome =
  | 'SUCCESS'
  | 'SESSION_ALREADY_ACTIVE'
  | 'READINESS_FAILED'
  | 'CONSENT_MISMATCH'
  | 'COORDINATOR_REVISION_MISMATCH'
  | 'RECORDER_ERROR'
  | 'ERROR';

export interface StartCaptureResult {
  outcome: StartCaptureOutcome;
  session?: CaptureSession;
  error?: string;
}

export interface CaptureSession {
  id: string;
  sourceType: CaptureSourceType;
  consentRevision: number;
  coordinatorRevision: number;
  startedAt: number;
  limits: SafetyLimits;
  status?: string;
  attemptId?: string;
  idempotencyKey?: string;
  calibrationId?: string;
  sourceEpoch?: number;
}

export interface EventRepositoryForStart {
  preallocateGapJournal?(sessionId: string, producerIds: string[], ordinarySlotsCount?: number): Promise<void>;
}

export interface SessionRepository {
  createSession(session: CaptureSession): Promise<void>;
  getActiveSession(): Promise<CaptureSession | null>;
  getSession?(id: string): Promise<CaptureSession | null>;
  updateSessionStatus?(id: string, status: string, reason?: string): Promise<void>;
  listByStatus?(status: string): Promise<CaptureSession[]>;
  clearActiveSession?(): Promise<void>;
}

export class StartCaptureUseCase {
  private coordinatorRevision = 1; // Monotonic revision

  constructor(
    private consentUseCase: ManageConsentUseCase,
    private sessionRepository: SessionRepository,
    private recorderPort: RecorderPort,
    private readinessUseCase?: CheckReadinessUseCase,
    private sessionClock?: SessionClockUseCase,
    private settingsRepository?: SettingsRepository,
    private eventRepository?: EventRepositoryForStart
  ) {}

  setCoordinatorRevision(revision: number): void {
    this.coordinatorRevision = revision;
  }

  getCoordinatorRevision(): number {
    return this.coordinatorRevision;
  }

  async rehydrateCoordinatorRevision(): Promise<number> {
    const active = await this.sessionRepository.getActiveSession();
    if (active && active.coordinatorRevision) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
    }
    return this.coordinatorRevision;
  }

  async coordinateStart(request: SourceSelectionRequest, streamId: string): Promise<StartCaptureResult | void> {
    const active = await this.sessionRepository.getActiveSession();
    if (active) {
      this.coordinatorRevision = Math.max(this.coordinatorRevision, active.coordinatorRevision);
      const error: any = new Error('Capture already active');
      error.code = 'SESSION_ALREADY_ACTIVE';
      throw error;
    }

    // 1. Readiness check before consent (AC-1.8.1)
    if (this.readinessUseCase) {
      const readinessResult = await this.readinessUseCase.execute();
      if (readinessResult.readiness.kind !== 'ready') {
        const error: any = new Error('Readiness check failed');
        error.code = 'READINESS_FAILED';
        throw error;
      }
    }

    // 2. Consent check
    const consent = await this.consentUseCase.checkConsent([]);
    
    // Check if the consent revision we got matches what the popup had when it started
    if (!consent.isCurrent || consent.revision !== request.consentRevision) {
      const error: any = new Error('Revision mismatch after selection');
      error.code = 'CONSENT_MISMATCH';
      throw error;
    }

    if (this.coordinatorRevision !== request.coordinatorRevision) {
      const error: any = new Error('Coordinator revision mismatch');
      error.code = 'COORDINATOR_REVISION_MISMATCH';
      throw error;
    }

    const currentCoordRev = ++this.coordinatorRevision;
    const sessionId = crypto.randomUUID();

    // 3. Snapshot safety limits into session record (Story 1.18, finding 5-9)
    let limits: SafetyLimits = DEFAULT_LIMITS;
    if (this.settingsRepository) {
      try {
        limits = await this.settingsRepository.getSafetyLimits();
      } catch {
        limits = DEFAULT_LIMITS;
      }
    }

    // 4. Derive calibrated clock readings (AC-1.7, finding 3-25)
    let startedAt = Date.now();
    let calibrationId: string | undefined;
    let sourceEpoch: number | undefined;

    if (this.sessionClock) {
      try {
        const meta = this.sessionClock.stamp(sessionId, 'session_coordinator', 0, 'lifecycle');
        startedAt = meta.sourceEpoch;
        calibrationId = meta.calibrationId;
        sourceEpoch = meta.sourceEpoch;
      } catch {
        startedAt = Date.now();
      }
    }

    // Atomically create session and transfer ownership
    const session: CaptureSession = {
      id: sessionId,
      sourceType: request.sourceType,
      consentRevision: consent.revision,
      coordinatorRevision: currentCoordRev,
      startedAt,
      limits,
      status: 'active',
      attemptId: request.attemptId,
      idempotencyKey: `start:${request.attemptId}:${currentCoordRev}`,
      ...(calibrationId && { calibrationId }),
      ...(sourceEpoch && { sourceEpoch })
    };
    await this.sessionRepository.createSession(session);

    // 4.1 Preallocate gap journal slots per producer (Story 1.13 / AD-22)
    if (this.eventRepository && typeof this.eventRepository.preallocateGapJournal === 'function') {
      try {
        const producerIds = ['screen_recorder', 'console', 'network', 'interaction-main-world'];
        await this.eventRepository.preallocateGapJournal(session.id, producerIds);
      } catch {
        // best-effort — gap journal is a safety net, not a blocker
      }
    }

    // 5. Transfer to recorder matching RecorderPort contract (finding 3-4)
    if (typeof this.recorderPort.start === 'function') {
      await this.recorderPort.start(session.id, 'screen_recorder', streamId, request.sourceType);
    }
    if (typeof (this.recorderPort as any).attachSource === 'function') {
      await (this.recorderPort as any).attachSource(request.attemptId, { streamId, sourceType: request.sourceType });
    }

    return {
      outcome: 'SUCCESS',
      session
    };
  }
}

