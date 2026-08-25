import type { CaptureSession, SessionRepository } from '../../../use-cases/session/start_capture';
import { openDatabase, type DatabaseDependencies } from './database';
import { getDefaultDependencies } from './default_dependencies';

const ACTIVE_STATUSES = new Set(['active', 'recording', 'paused', 'stopping', 'deleting']);

export class IndexedDBSessionRepository implements SessionRepository {
  private dependencies: DatabaseDependencies;

  constructor(dependencies?: DatabaseDependencies) {
    this.dependencies = dependencies ?? getDefaultDependencies();
  }

  async createSession(session: CaptureSession): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.transaction('rw', db.dexie.table('sessions'), async () => {
        const records = await db.dexie.table('sessions').toArray();
        const activeRecord = records.find((r: any) => ACTIVE_STATUSES.has(r.status ?? 'active'));
        if (activeRecord) {
          throw new Error('An active session already exists');
        }
        await db.dexie.table('sessions').put(session);
      });
    } finally {
      db.close();
    }
  }

  async getActiveSession(): Promise<CaptureSession | null> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      const records = await db.dexie.table('sessions').toArray();
      const active = records.find((r: any) => ACTIVE_STATUSES.has(r.status ?? 'active'));
      return (active as CaptureSession) ?? null;
    } finally {
      db.close();
    }
  }

  async getSession(id: string): Promise<CaptureSession | null> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      const record = await db.dexie.table('sessions').get(id);
      return (record as CaptureSession) ?? null;
    } finally {
      db.close();
    }
  }

  async updateSessionStatus(id: string, status: string, reason?: string): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.transaction('rw', db.dexie.table('sessions'), async () => {
        const existing = await db.dexie.table('sessions').get(id);
        if (existing) {
          await db.dexie.table('sessions').put({
            ...existing,
            status,
            ...(reason !== undefined && { stopReason: reason }),
          });
        }
      });
    } finally {
      db.close();
    }
  }

  async listByStatus(status: string): Promise<CaptureSession[]> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      const records = await db.dexie.table('sessions').toArray();
      return records.filter((r: any) => r.status === status) as CaptureSession[];
    } finally {
      db.close();
    }
  }

  async clearActiveSession(): Promise<void> {
    const db = await openDatabase({ dependencies: this.dependencies });
    try {
      await db.dexie.transaction('rw', db.dexie.table('sessions'), async () => {
        const records = await db.dexie.table('sessions').toArray();
        for (const record of records) {
          if (ACTIVE_STATUSES.has(record.status ?? 'active')) {
            await db.dexie.table('sessions').delete(record.id);
          }
        }
      });
    } finally {
      db.close();
    }
  }
}
