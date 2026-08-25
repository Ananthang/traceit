import type { CaptureSession } from './start_capture';
import type { SafetyLimits } from '../../policy/limits';
import { DEFAULT_LIMITS } from '../../policy/limits';
import type { StopCaptureUseCase } from './hud_commands';
import type { SessionClockUseCase } from '../evidence/session_clock';

export const WARNING_THRESHOLD_80 = 0.8;
export const WARNING_THRESHOLD_90 = 0.9;

export interface StorageAccounting {
  getEstimatedStorageBytes(sessionId: string): Promise<number>;
}

export class CheckLimitsUseCase {
  private lastWarningBySession = new Map<string, number>();

  constructor(
    private clock: SessionClockUseCase,
    private stopUc: StopCaptureUseCase,
    private accounting: StorageAccounting,
    private broadcastWarning: (message: string) => void
  ) {}

  private async getDurableWarning(sessionId: string): Promise<number> {
    if (this.lastWarningBySession.has(sessionId)) {
      return this.lastWarningBySession.get(sessionId)!;
    }
    if (typeof chrome !== 'undefined' && chrome?.storage?.local?.get) {
      try {
        const key = `warning_level_${sessionId}`;
        const result = await new Promise<Record<string, any>>((resolve) => {
          chrome.storage.local.get([key], (items: Record<string, any>) => resolve(items));
        });
        const level = result[key] ?? 0;
        this.lastWarningBySession.set(sessionId, level);
        return level;
      } catch {
        return 0;
      }
    }
    return this.lastWarningBySession.get(sessionId) ?? 0;
  }

  private async setDurableWarning(sessionId: string, level: number): Promise<void> {
    this.lastWarningBySession.set(sessionId, level);
    if (typeof chrome !== 'undefined' && chrome?.storage?.local?.set) {
      try {
        const key = `warning_level_${sessionId}`;
        await new Promise<void>((resolve) => {
          chrome.storage.local.set({ [key]: level }, () => resolve());
        });
      } catch {
        // ignore
      }
    }
  }

  async execute(session: CaptureSession): Promise<void> {
    if (!session || !session.limits) {
      return;
    }

    const nonRecordingStatuses = ['stopping', 'stopped', 'ready', 'partial', 'failed', 'deleting', 'deleted', 'completed'];
    if (session.status && nonRecordingStatuses.includes(session.status)) {
      return;
    }

    let elapsed = 0;
    try {
      const metadata = this.clock.stamp(session.id, 'session_limits', 0, 'lifecycle');
      elapsed = metadata.sessionOffset;
    } catch {
      return;
    }

    const storageBytes = await this.accounting.getEstimatedStorageBytes(session.id);
    const limits: SafetyLimits = session.limits || DEFAULT_LIMITS;
    const { maxDurationMs, maxStorageBytes } = limits;

    const durationPct = elapsed / maxDurationMs;
    const storagePct = storageBytes / maxStorageBytes;
    const maxPct = Math.max(durationPct, storagePct);

    if (maxPct >= 1.0) {
      const reason = durationPct >= 1.0 ? 'duration_limit_reached' : 'storage_limit_reached';
      await this.stopUc.execute(session.id, reason);
      return;
    }

    const currentWarning = await this.getDurableWarning(session.id);

    // Reset path when utilization drops below thresholds
    if (maxPct < WARNING_THRESHOLD_80 && currentWarning > 0) {
      await this.setDurableWarning(session.id, 0);
      return;
    }
    if (maxPct < WARNING_THRESHOLD_90 && currentWarning === 90) {
      await this.setDurableWarning(session.id, 80);
      return;
    }

    if (maxPct >= WARNING_THRESHOLD_90 && currentWarning < 90) {
      await this.setDurableWarning(session.id, 90);
      this.broadcastWarning('Approaching 90% of safety limit');
    } else if (maxPct >= WARNING_THRESHOLD_80 && currentWarning < 80) {
      await this.setDurableWarning(session.id, 80);
      this.broadcastWarning('Approaching 80% of safety limit');
    }
  }
}
