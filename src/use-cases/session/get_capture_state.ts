import type { CaptureStateProjection, CurrentSession, CaptureHealthSummary } from '../../domain/session/projection';
import type { SessionRepository } from './start_capture';
import type { HealthTracker } from './health_tracker';

export class GetCaptureStateUseCase {
  constructor(
    private sessionRepository: SessionRepository,
    private healthTracker?: HealthTracker
  ) {}

  async execute(): Promise<CaptureStateProjection> {
    const active = await this.sessionRepository.getActiveSession();
    if (!active) {
      return { session: null, health: null };
    }
    
    const session: CurrentSession = {
      id: active.id,
      sourceType: active.sourceType,
      startedAt: active.startedAt,
      limits: (active as any).limits ?? { maxDurationMs: 3600000, maxStorageBytes: 524288000 },
      status: (active as any).status ?? 'recording',
      stopReason: (active as any).stopReason,
    };

    let health: CaptureHealthSummary;
    if (this.healthTracker) {
      health = this.healthTracker.getSummary();
    } else {
      const defaultStreams = [
        { streamId: 'console', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'network', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'action', status: 'healthy' as const, lastEventTimeMs: Date.now() },
        { streamId: 'media', status: 'healthy' as const, lastEventTimeMs: Date.now() },
      ];
      health = {
        isHealthy: true,
        streams: defaultStreams,
      };
    }

    return {
      session,
      health,
    };
  }
}

