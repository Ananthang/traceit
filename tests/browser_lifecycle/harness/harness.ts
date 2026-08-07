/**
 * Story 1.2 AC 9 test-only harness. Bundled by `vite.test-harness.config.ts`
 * into `dist/test-harness/` (never part of the shipped extension or viewer —
 * `package_scan.mjs` only inspects `dist/extension` and `dist/viewer`) and
 * loaded by the Playwright browser-lifecycle suite so those tests exercise
 * the real production persistence adapter instead of reimplementing raw
 * `indexedDB` calls that would still pass if `src/infrastructure/persistence`
 * were deleted.
 */
import {
  type DatabaseHandle,
  deleteDatabase,
  openDatabase,
  runTransaction,
} from '../../../src/infrastructure/persistence/indexeddb/database';
import type {SchemaVersionNode} from '../../../src/infrastructure/persistence/indexeddb/schema';
import {installMigration} from '../../../src/infrastructure/persistence/migrations/registry';

function dependencies(): {
  indexedDB: IDBFactory;
  IDBKeyRange: typeof IDBKeyRange;
} {
  return {indexedDB: window.indexedDB, IDBKeyRange: window.IDBKeyRange};
}

const openHandles = new Map<string, DatabaseHandle>();

async function reset(): Promise<void> {
  for (const handle of openHandles.values()) handle.close();
  openHandles.clear();
  await deleteDatabase(dependencies());
}

export interface OpenResult {
  readonly requestedVersion: number;
  readonly onDiskVersion: number;
  readonly openedAtVersion: number;
  readonly writable: boolean;
}

async function open(
  id: string,
  requestedVersion: number,
  graph?: readonly SchemaVersionNode[],
): Promise<OpenResult> {
  const handle = await openDatabase({
    dependencies: dependencies(),
    requestedVersion,
    ...(graph !== undefined ? {graph} : {}),
  });
  openHandles.set(id, handle);
  return {
    requestedVersion: handle.requestedVersion,
    onDiskVersion: handle.onDiskVersion,
    openedAtVersion: handle.openedAtVersion,
    writable: handle.writable,
  };
}

function handleOf(id: string): DatabaseHandle {
  const handle = openHandles.get(id);
  if (handle === undefined) throw new Error(`HARNESS_HANDLE_NOT_FOUND:${id}`);
  return handle;
}

function isOpen(id: string): boolean {
  return openHandles.get(id)?.dexie.isOpen() ?? false;
}

function close(id: string): void {
  openHandles.get(id)?.close();
  openHandles.delete(id);
}

async function put(
  id: string,
  storeName: string,
  value: unknown,
): Promise<void> {
  const handle = handleOf(id);
  await runTransaction(handle, 'readwrite', [storeName], () =>
    (
      handle.dexie as unknown as {
        table: (n: string) => {put: (v: unknown) => Promise<unknown>};
      }
    )
      .table(storeName)
      .put(value),
  );
}

async function get(
  id: string,
  storeName: string,
  key: unknown,
): Promise<unknown> {
  const handle = handleOf(id);
  return runTransaction(handle, 'readonly', [storeName], () =>
    (
      handle.dexie as unknown as {
        table: (n: string) => {get: (k: unknown) => Promise<unknown>};
      }
    )
      .table(storeName)
      .get(key),
  );
}

function registerThrowingMigration(version: number, message: string): void {
  installMigration(version, () => {
    throw new Error(message);
  });
}

async function openExpectingRejection(
  id: string,
  requestedVersion: number,
  graph?: readonly SchemaVersionNode[],
): Promise<{message: string}> {
  try {
    await open(id, requestedVersion, graph);
    throw new Error('HARNESS_EXPECTED_REJECTION_BUT_OPEN_SUCCEEDED');
  } catch (error) {
    return {message: error instanceof Error ? error.message : String(error)};
  }
}

declare global {
  interface Window {
    __persistenceHarness: {
      reset: typeof reset;
      open: typeof open;
      openExpectingRejection: typeof openExpectingRejection;
      isOpen: typeof isOpen;
      close: typeof close;
      put: typeof put;
      get: typeof get;
      registerThrowingMigration: typeof registerThrowingMigration;
    };
  }
}

window.__persistenceHarness = {
  reset,
  open,
  openExpectingRejection,
  isOpen,
  close,
  put,
  get,
  registerThrowingMigration,
};
