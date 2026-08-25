import { loadPhase0DecisionRecord } from './phase0/decision';

export interface SafetyLimits {
  maxDurationMs: number;
  maxStorageBytes: number;
}

const phase0Record = loadPhase0DecisionRecord();

export const WARNING_THRESHOLDS = Object.freeze({
  LOW: phase0Record.bounds.warningThresholdLow,
  HIGH: phase0Record.bounds.warningThresholdHigh,
});

export const DEFAULT_LIMITS: SafetyLimits = Object.freeze({
  maxDurationMs: phase0Record.bounds.defaultDurationMs,
  maxStorageBytes: phase0Record.bounds.defaultStorageBytes,
});

export function validateSafetyLimits(limits: unknown): SafetyLimits {
  if (!limits || typeof limits !== 'object') {
    throw new TypeError('INVALID_SAFETY_LIMITS: Limits must be a non-null object');
  }

  const { maxDurationMs, maxStorageBytes } = limits as Record<string, unknown>;

  if (
    typeof maxDurationMs !== 'number' ||
    !Number.isFinite(maxDurationMs) ||
    !Number.isInteger(maxDurationMs) ||
    maxDurationMs < phase0Record.bounds.minDurationMs ||
    maxDurationMs > phase0Record.bounds.maxDurationMs
  ) {
    throw new RangeError(
      `INVALID_SAFETY_LIMITS: maxDurationMs must be an integer between ${phase0Record.bounds.minDurationMs} and ${phase0Record.bounds.maxDurationMs} ms`
    );
  }

  if (
    typeof maxStorageBytes !== 'number' ||
    !Number.isFinite(maxStorageBytes) ||
    maxStorageBytes < phase0Record.bounds.minStorageBytes ||
    maxStorageBytes > phase0Record.bounds.maxStorageBytes
  ) {
    throw new RangeError(
      `INVALID_SAFETY_LIMITS: maxStorageBytes must be a positive number between ${phase0Record.bounds.minStorageBytes} and ${phase0Record.bounds.maxStorageBytes} bytes`
    );
  }

  return {
    maxDurationMs,
    maxStorageBytes,
  };
}

export class SettingsRepository {
  async getSafetyLimits(): Promise<SafetyLimits> {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(DEFAULT_LIMITS);
        return;
      }
      chrome.storage.local.get(['safetyLimits'], (result) => {
        if (result?.safetyLimits) {
          try {
            const validated = validateSafetyLimits(result.safetyLimits);
            resolve(validated);
          } catch {
            // Defense against corrupted storage: fall back to validated default
            resolve(DEFAULT_LIMITS);
          }
        } else {
          resolve(DEFAULT_LIMITS);
        }
      });
    });
  }

  async setSafetyLimits(limits: SafetyLimits): Promise<void> {
    const validated = validateSafetyLimits(limits);
    return new Promise((resolve, reject) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve();
        return;
      }
      chrome.storage.local.set({ safetyLimits: validated }, () => {
        if (chrome.runtime?.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve();
        }
      });
    });
  }
}

