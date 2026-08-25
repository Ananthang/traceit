import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import { IndexedDBSessionRepository } from '../../src/infrastructure/persistence/indexeddb/session_repository';
import * as database from '../../src/infrastructure/persistence/indexeddb/database';

const originalOpenDatabase = database.openDatabase;
vi.spyOn(database, 'openDatabase').mockImplementation(async () => {
  return originalOpenDatabase({ dependencies: { indexedDB, IDBKeyRange } });
});

describe('IndexedDBSessionRepository', () => {
  let repository: IndexedDBSessionRepository;

  beforeEach(async () => {
    await database.deleteDatabase({ indexedDB, IDBKeyRange });
    repository = new IndexedDBSessionRepository();
  });

  afterEach(async () => {
    await database.deleteDatabase({ indexedDB, IDBKeyRange });
  });

  test('creates and retrieves active session', async () => {
    const session = {
      id: 'session-1',
      sourceType: 'active_tab' as const,
      consentRevision: 1,
      coordinatorRevision: 1,
      startedAt: 1000,
      limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 }
    };
    
    await repository.createSession(session);
    
    const active = await repository.getActiveSession();
    expect(active).not.toBeNull();
    expect(active?.id).toBe('session-1');
  });

  test('enforces single active session invariant', async () => {
    const session1 = {
      id: 'session-1',
      sourceType: 'active_tab' as const,
      consentRevision: 1,
      coordinatorRevision: 1,
      startedAt: 1000,
      limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 }
    };
    await repository.createSession(session1);
    
    const session2 = {
      id: 'session-2',
      sourceType: 'display_picker' as const,
      consentRevision: 1,
      coordinatorRevision: 2,
      startedAt: 2000,
      limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 }
    };
    await expect(repository.createSession(session2)).rejects.toThrow('An active session already exists');
  });

  test('can clear active session', async () => {
    const session = {
      id: 'session-1',
      sourceType: 'active_tab' as const,
      consentRevision: 1,
      coordinatorRevision: 1,
      startedAt: 1000,
      limits: { maxDurationMs: 3600000, maxStorageBytes: 2147483648 }
    };
    await repository.createSession(session);
    await repository.clearActiveSession();
    
    const active = await repository.getActiveSession();
    expect(active).toBeNull();
  });
});
