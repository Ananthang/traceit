import type { StoragePressurePort } from '../../domain/ports/storage_pressure_port';

export interface SessionSummary {
  id: string;
  sizeBytes: number;
  name?: string;
}

export interface StoragePressureWarning {
  outcome: 'warning' | 'full' | 'unknown' | 'safe';
  cause: string;
  preservedDataStatement: string;
  nextAction: string;
  largestSessions: SessionSummary[];
  settingsRoute: string;
}

export interface StoragePressureCheckResult {
  warning: boolean;
  isFull: boolean;
  text?: string;
  confidence: 'reliable' | 'uncertain' | 'unavailable';
  state: 'safe' | 'warning' | 'full' | 'unknown';
  warningDetails?: StoragePressureWarning;
  revision: number;
}

export class StoragePressurePolicy {
  private lastWarningRevision = 0;

  constructor(
    private port: StoragePressurePort,
    private sessionLister?: () => Promise<SessionSummary[]>
  ) {}
  
  async checkPressure(): Promise<StoragePressureCheckResult> {
    let usageBytes = 0;
    let quotaBytes = 0;
    let isReliable = false;

    if (typeof this.port.probeStorage === 'function') {
      const probe = await this.port.probeStorage();
      if (probe.state === 'unavailable') {
        return this.createUnknownResult('Storage estimation is unavailable in this environment.');
      }
      usageBytes = probe.usage;
      quotaBytes = probe.quota;
      isReliable = true;
    } else if (typeof this.port.getEstimate === 'function') {
      const estimate = await this.port.getEstimate();
      usageBytes = estimate.usageBytes;
      quotaBytes = estimate.quotaBytes;
      isReliable = estimate.isReliable;
    } else {
      return this.createUnknownResult('No storage estimation method available on port.');
    }

    if (!isReliable || quotaBytes <= 0) {
      return this.createUnknownResult('Storage quota estimate is uncertain or unavailable.');
    }
    
    const pct = usageBytes / quotaBytes;
    const largestSessions = this.sessionLister ? await this.sessionLister() : [];
    
    if (pct > 0.95) {
      this.lastWarningRevision++;
      return {
        warning: true,
        isFull: true,
        text: 'Storage is full',
        confidence: 'reliable',
        state: 'full',
        revision: this.lastWarningRevision,
        warningDetails: {
          outcome: 'full',
          cause: 'Available browser storage exceeds 95% threshold',
          preservedDataStatement: 'Existing recorded sessions are preserved locally',
          nextAction: 'Export or delete older sessions in Settings before starting new recordings',
          largestSessions,
          settingsRoute: '/settings/storage',
        },
      };
    }
    if (pct > 0.85) {
      this.lastWarningRevision++;
      return {
        warning: true,
        isFull: false,
        text: 'Storage is nearly full',
        confidence: 'reliable',
        state: 'warning',
        revision: this.lastWarningRevision,
        warningDetails: {
          outcome: 'warning',
          cause: 'Available browser storage exceeds 85% warning threshold',
          preservedDataStatement: 'Existing sessions remain intact',
          nextAction: 'Manage storage headroom in Settings',
          largestSessions,
          settingsRoute: '/settings/storage',
        },
      };
    }
    return {
      warning: false,
      isFull: false,
      confidence: 'reliable',
      state: 'safe',
      revision: this.lastWarningRevision,
    };
  }

  private createUnknownResult(cause: string): StoragePressureCheckResult {
    this.lastWarningRevision++;
    return {
      warning: true,
      isFull: false,
      text: 'Storage estimation unavailable',
      confidence: 'unavailable',
      state: 'unknown',
      revision: this.lastWarningRevision,
      warningDetails: {
        outcome: 'unknown',
        cause,
        preservedDataStatement: 'Existing data preserved',
        nextAction: 'Verify browser storage permissions and available disk space in Settings',
        largestSessions: [],
        settingsRoute: '/settings/storage',
      },
    };
  }
}

