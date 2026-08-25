import type { StreamStatus } from '../../../domain/session/projection';
import { openDatabase, type DatabaseDependencies } from './database';
import { getDefaultDependencies } from './default_dependencies';

export interface StreamHealthRecord {
  id: string; // e.g. `${sessionId}:${streamId}`
  sessionId: string;
  streamId: string;
  status: StreamStatus;
  lastEventTimeMs: number | null;
  failureCause?: string | undefined;
  causeCode?: string | undefined;
  interval?: number;
  sequence?: number;
  revision?: number;
  updatedAt: number;
}

export interface StreamHealthRepository {
  recordTransition(record: StreamHealthRecord): Promise<void>;
  getStreamHealth(sessionId: string): Promise<StreamHealthRecord[]>;
}

export class IndexedDBStreamHealthRepository implements StreamHealthRepository {
  private dependencies: DatabaseDependencies;

  constructor(dependencies?: DatabaseDependencies) {
    this.dependencies = dependencies ?? getDefaultDependencies();
  }

  async recordTransition(record: StreamHealthRecord): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.transaction('rw', db.dexie.table('streamHealth'), async () => {
        await db.dexie.table('streamHealth').put(record);
      });
    } finally {
      db.close();
    }
  }

  async getStreamHealth(sessionId: string): Promise<StreamHealthRecord[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      const records = await db.dexie.table('streamHealth').where('sessionId').equals(sessionId).toArray();
      return records as StreamHealthRecord[];
    } finally {
      db.close();
    }
  }
}
