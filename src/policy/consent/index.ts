import { type DataClass, CURRENT_POLICY_VERSION } from '../data_inventory';

export interface ConsentRecord {
  readonly id: string;
  readonly policyVersion: number;
  readonly dataClasses: DataClass[];
  readonly timestamp: number;
  readonly productVersion: string;
}

/**
 * Returns list of DataClasses that were modified between policy versions.
 * In AC-31.6/AC-31.17-31.25, material policy changes invalidate only affected classes.
 */
export function getAffectedDataClasses(fromVersion: number, toVersion: number): DataClass[] {
  if (fromVersion >= toVersion) return [];
  // Policy migration table: version -> classes whose policy changed in that version
  const policyChanges: Record<number, DataClass[]> = {
    1: ['video', 'audio', 'console', 'networkMetadata', 'networkBodies', 'userActions'],
  };
  const affected = new Set<DataClass>();
  for (let v = fromVersion + 1; v <= toVersion; v++) {
    const changes = policyChanges[v] || ['video', 'audio', 'console', 'networkMetadata', 'networkBodies', 'userActions'];
    for (const c of changes) {
      affected.add(c);
    }
  }
  return Array.from(affected);
}

export function evaluateCurrentConsent(
  record: ConsentRecord | undefined,
  requestedClasses: DataClass[]
): {
  isCurrent: boolean;
  missingClasses: DataClass[];
  requiresReconsent: boolean;
  revision: number;
} {
  if (!record) {
    return {
      isCurrent: false,
      missingClasses: requestedClasses,
      requiresReconsent: true,
      revision: 0
    };
  }

  // Material policy changes invalidate only affected classes (AC-31.6, AC-31.17-31.25)
  const isOutdated = record.policyVersion < CURRENT_POLICY_VERSION;
  const affectedClasses = isOutdated ? getAffectedDataClasses(record.policyVersion, CURRENT_POLICY_VERSION) : [];
  
  // A class is valid if it was consented in record AND not affected by policy change
  const validConsentedClasses = new Set(
    record.dataClasses.filter(c => !affectedClasses.includes(c))
  );

  const missingClasses = requestedClasses.filter(c => !validConsentedClasses.has(c));

  return {
    isCurrent: missingClasses.length === 0,
    missingClasses,
    requiresReconsent: missingClasses.length > 0,
    revision: record.timestamp
  };
}

