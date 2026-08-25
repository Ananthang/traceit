import type { ConsentRecord } from '../../../policy/consent';
import { openDatabase, type DatabaseDependencies } from './database';
import { getDefaultDependencies } from './default_dependencies';

export class IndexedDBConsentRepository {
  private dependencies: DatabaseDependencies;

  constructor(dependencies?: DatabaseDependencies) {
    this.dependencies = dependencies ?? getDefaultDependencies();
  }

  async getLatestConsent(): Promise<ConsentRecord | undefined> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      const records = await db.dexie.table('consents').orderBy('timestamp').reverse().limit(1).toArray();
      return records[0] as ConsentRecord | undefined;
    } finally {
      db.close();
    }
  }

  async saveConsent(record: ConsentRecord): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.table('consents').add(record);
    } finally {
      db.close();
    }
  }
}
