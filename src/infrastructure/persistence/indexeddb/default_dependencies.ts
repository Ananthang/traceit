import type { DatabaseDependencies } from './database';

export function getDefaultDependencies(): DatabaseDependencies {
  return {
    indexedDB: typeof indexedDB !== 'undefined' ? indexedDB : (globalThis as any).indexedDB,
    IDBKeyRange: typeof IDBKeyRange !== 'undefined' ? IDBKeyRange : (globalThis as any).IDBKeyRange,
  };
}
