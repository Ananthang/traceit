import type { ReadinessState, TabTarget } from '../../domain/readiness/model';
import type { ReadinessPort } from '../../domain/ports/readiness_port';
import type { StoragePressurePort, StorageEstimate, StorageEstimateResult } from '../../domain/ports/storage_pressure_port';

export interface CheckReadinessResult {
  readiness: ReadinessState;
  /**
   * Always populated when a check completes, regardless of which blocker (if
   * any) wins precedence, so storage headroom can be shown whenever
   * readiness is checked (AC-1), not only when storage itself blocks.
   */
  storage: StorageEstimateResult;
}

export class CheckReadinessUseCase {
  constructor(
    private readinessPort: ReadinessPort,
    private storagePort: StoragePressurePort | { probeStorage?: () => Promise<StorageEstimateResult>; getEstimate?: () => Promise<StorageEstimate> }
  ) {}

  private async getStorageEstimate(): Promise<StorageEstimateResult> {
    try {
      if (typeof this.storagePort.probeStorage === 'function') {
        return await this.storagePort.probeStorage();
      }
      if (typeof this.storagePort.getEstimate === 'function') {
        const est = await this.storagePort.getEstimate();
        if (!est || !est.isReliable) {
          return { state: 'unavailable' };
        }
        const minRequired = 50 * 1024 * 1024; // 50MB headroom required
        const available = est.quotaBytes - est.usageBytes;
        if (available < minRequired) {
          return {
            state: 'unsafe_headroom',
            usage: est.usageBytes,
            quota: est.quotaBytes,
            required: minRequired
          };
        }
        return {
          state: 'safe',
          usage: est.usageBytes,
          quota: est.quotaBytes
        };
      }
      return { state: 'unavailable' };
    } catch {
      return { state: 'unavailable' };
    }
  }

  /**
   * Projects the current readiness state by querying available ports.
   * Resolves precedence: Tab restrictions > Storage pressure > Permission requirements.
   *
   * @param requiredPermissions Permissions required for the currently selected Evidence Streams.
   * @param preProbedTab Optional tab result already probed by caller to prevent race conditions.
   */
  async execute(
    requiredPermissions: string[] = [],
    preProbedTab?: TabTarget | { error: string }
  ): Promise<CheckReadinessResult> {
    try {
      // Probe tab and storage together; storage is needed for display even
      // when a tab restriction ends up taking precedence for `readiness.kind`.
      const [tabResult, storage] = await Promise.all([
        preProbedTab !== undefined ? Promise.resolve(preProbedTab) : this.readinessPort.probeCurrentTab(),
        this.getStorageEstimate(),
      ]);

      if (typeof tabResult === 'object' && tabResult !== null && 'error' in tabResult) {
        return {
          storage,
          readiness: {
            kind: 'unsupported_or_restricted',
            blocker: {
              type: tabResult.error === 'restricted' ? 'restricted_page' : 'unsupported_url',
              reason: tabResult.error
            }
          }
        };
      }

      if (storage.state === 'unsafe_headroom' || storage.state === 'unavailable') {
        return {
          storage,
          readiness: {
            kind: 'storage_unsafe',
            blocker: {
              type: storage.state === 'unavailable' ? 'estimation_unavailable' : 'insufficient_headroom',
              reason: storage.state === 'unsafe_headroom'
                ? `Required ${((storage.required ?? 0) / (1024 * 1024)).toFixed(0)}MB minimum headroom`
                : 'Storage estimation unavailable'
            }
          }
        };
      }

      if (requiredPermissions.length > 0) {
        const hasPermissions = await this.readinessPort.probePermissions(requiredPermissions);
        if (!hasPermissions) {
          return {
            storage,
            readiness: {
              kind: 'permission_required',
              blocker: {
                type: 'permission_required',
                missingPermissions: requiredPermissions,
                correctiveAction: 'request_permissions'
              }
            }
          };
        }
      }

      return { storage, readiness: { kind: 'ready' } };
    } catch {
      // Fallback in case of unexpected exceptions during capability probes
      return {
        storage: { state: 'unavailable' },
        readiness: {
          kind: 'unsupported_or_restricted',
          blocker: {
            type: 'missing_api',
            reason: 'Failed to probe browser capabilities'
          }
        }
      };
    }
  }

  /**
   * Subscribes to capability/permission changes to re-evaluate readiness.
   */
  subscribe(callback: () => void): () => void {
    return this.readinessPort.subscribeToChanges(callback);
  }
}

