import {indexedDB} from 'fake-indexeddb';
import {describe, expect, test} from 'vitest';

import {INDEXEDDB_SCHEMA_OWNER} from '../../src/infrastructure/persistence/indexeddb/schema';

describe('AC-4 real IndexedDB test layer', () => {
  test('uses an actual IndexedDB transaction surface', async () => {
    const request = indexedDB.open('tracet-bootstrap', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('probe');
    };
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('INDEXEDDB_PROBE_FAILED'));
    });
    expect(database.objectStoreNames.contains('probe')).toBe(true);
    expect(INDEXEDDB_SCHEMA_OWNER).toBe('reserved-for-story-1.2');
    database.close();
  });
});
