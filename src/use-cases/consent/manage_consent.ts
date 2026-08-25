import type { ConsentRecord } from '../../policy/consent';
import { evaluateCurrentConsent } from '../../policy/consent';
import { CURRENT_POLICY_VERSION, type DataClass } from '../../policy/data_inventory';

export interface ConsentRepository {
  getLatestConsent(): Promise<ConsentRecord | undefined>;
  saveConsent(record: ConsentRecord): Promise<void>;
}

export class ManageConsentUseCase {
  private lastRevision = 0;

  constructor(
    private repository: ConsentRepository,
    private getProductVersion: () => string = () => {
      if (typeof chrome !== 'undefined' && chrome?.runtime?.getManifest) {
        try {
          return chrome.runtime.getManifest()?.version ?? '1.0.0';
        } catch {
          return '1.0.0';
        }
      }
      return '1.0.0';
    }
  ) {}

  private getNextRevision(): number {
    const now = Date.now();
    this.lastRevision = now > this.lastRevision ? now : this.lastRevision + 1;
    return this.lastRevision;
  }

  async checkConsent(requestedClasses: DataClass[]) {
    const record = await this.repository.getLatestConsent();
    return evaluateCurrentConsent(record, requestedClasses);
  }

  saveConsent(requestedClasses: DataClass[], productVersion?: string): { revision: number; persist: Promise<void> } {
    const revision = this.getNextRevision();
    const pVersion = productVersion ?? this.getProductVersion();

    const record: ConsentRecord & { revision?: number } = {
      id: crypto.randomUUID(),
      policyVersion: CURRENT_POLICY_VERSION,
      dataClasses: requestedClasses,
      timestamp: Date.now(),
      productVersion: pVersion,
      revision
    };

    return { 
      revision, 
      persist: this.repository.saveConsent(record) 
    };
  }
}
