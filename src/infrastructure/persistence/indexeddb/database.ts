import Dexie from 'dexie';
import type {TransactionMode} from 'dexie';

import {
  CURRENT_SCHEMA_VERSION,
  DATABASE_NAME,
  SCHEMA_GRAPH,
  type SchemaVersionNode,
  type StoreDescriptor,
  schemaNodesUpTo,
} from './schema';
import {
  newerSchemaPresent,
  planUpgrade,
  resolveAcceptableVersion,
  validateMigrationGraph,
} from '../migrations/registry';

export type {MigrationTransaction} from '../migrations/registry';

/**
 * Injected IndexedDB primitives. Node repository tests inject
 * `fake-indexeddb` here (so its factory/key-range never leak as globals across
 * projects); the browser injects the native implementations. This keeps the
 * adapter deterministic and the dependency explicit rather than ambient.
 */
export interface DatabaseDependencies {
  readonly indexedDB: IDBFactory;
  readonly IDBKeyRange: typeof IDBKeyRange;
}

export interface OpenDatabaseOptions {
  readonly dependencies: DatabaseDependencies;
  readonly requestedVersion?: number;
  /**
   * Optional graph override for test-only ephemeral descriptors. Production
   * callers never set this; it keeps speculative feature stores out of the
   * production registry (AC 6).
   */
  readonly graph?: readonly SchemaVersionNode[];
  /**
   * Fires when a remote context (another tab, another repository instance)
   * forces this handle closed via a `versionchange` event. Without this
   * signal, in-flight callers only discover the closure as an opaque Dexie
   * error the next time they touch the handle.
   */
  readonly onVersionChange?: () => void;
}

export interface DatabaseHandle {
  readonly dexie: Dexie;
  readonly requestedVersion: number;
  readonly onDiskVersion: number;
  readonly openedAtVersion: number;
  readonly writable: boolean;
  close(): void;
}

/**
 * Render a StoreDescriptor as a Dexie stores-spec string. Dexie's spec language
 * names an index by its key path; a named index whose name differs from its key
 * path cannot be expressed in that language, so the adapter rejects it rather
 * than silently producing an inconsistent schema.
 */
function dexieSpec(store: StoreDescriptor): string {
  // The primary key token carries no meaningful `&` (unique) syntax in Dexie —
  // a primary key is unique by definition — so it is emitted bare.
  const parts: string[] = [store.keyPath];
  for (const index of store.indexes) {
    if (index.name !== index.keyPath) {
      throw new Error(
        `DEXIE_INDEX_NAME_KEYPATH_MISMATCH:${store.name}:${index.name}:${index.keyPath}`,
      );
    }
    parts.push(`${index.unique ? '&' : ''}${index.name}`);
  }
  return parts.join(',');
}

function dexieStoresSpec(
  stores: readonly StoreDescriptor[],
): Record<string, string> {
  const spec: Record<string, string> = {};
  for (const store of stores) {
    spec[store.name] = dexieSpec(store);
  }
  return spec;
}

/**
 * Declare every version's stores spec (Dexie requires the full cumulative
 * chain from version 1, even for versions already applied on disk) and wire
 * each upgrade edge's registered migration. `planUpgrade` is the single owner
 * of "which versions need an upgrade callback wired, in what order" — this
 * function does not re-derive that ordering itself.
 */
function configureVersions(
  db: Dexie,
  onDiskVersion: number,
  requestedVersion: number,
  graph: readonly SchemaVersionNode[],
): void {
  const nodes = schemaNodesUpTo(requestedVersion, graph);
  const plannedMigrations = new Map(
    planUpgrade(onDiskVersion, requestedVersion, graph).map((planned) => [
      planned.node.version,
      planned.migration,
    ]),
  );
  for (const node of nodes) {
    const version = db
      .version(node.version)
      .stores(dexieStoresSpec(node.stores));
    const migration = plannedMigrations.get(node.version);
    if (migration !== undefined) {
      // Dexie passes its Transaction; it structurally satisfies the adapter-
      // neutral MigrationTransaction surface, so no unchecked cast is needed.
      version.upgrade((trans) => migration(trans));
    }
  }
}

/**
 * Read the durable on-disk logical schema version without attempting an
 * upgrade or creating a foreign empty database. Dexie stores logical versions
 * multiplied by 10 in the raw IndexedDB database version (logical 1 → raw 10,
 * logical 2 → raw 20), so the adapter divides back and newer-schema detection
 * compares logical versions. A database that does not yet exist reports 0.
 */
async function readOnDiskVersion(deps: DatabaseDependencies): Promise<number> {
  const listing = await deps.indexedDB.databases();
  const found = listing.find((database) => database.name === DATABASE_NAME);
  if (found === undefined) return 0;
  const rawVersion = found.version ?? 0;
  if (
    rawVersion !== 0 &&
    (!Number.isInteger(rawVersion) || rawVersion % 10 !== 0)
  ) {
    throw new Error(`ON_DISK_VERSION_NOT_DEXIE_SHAPED:${rawVersion}`);
  }
  return rawVersion / 10;
}

/**
 * Open the database at the requested schema version. Newer-schema detection
 * refuses to open (and never silently downgrades); a registered migration that
 * throws aborts the IndexedDB upgrade transaction atomically, preserving prior
 * data. A `versionchange` event from another context closes this stale
 * connection so that upgrade or delete is never blocked.
 */
export async function openDatabase(
  options: OpenDatabaseOptions,
): Promise<DatabaseHandle> {
  const {dependencies} = options;
  // Passing `options.graph` through (rather than the defaulted `graph` below)
  // preserves the `graph === undefined` signal `validateMigrationGraph` uses
  // to decide whether the production head-matches-current invariant applies;
  // a defaulted value here would make that check permanently unreachable on
  // the production open path.
  validateMigrationGraph(options.graph);
  const graph = options.graph ?? SCHEMA_GRAPH;
  const requestedVersion = options.requestedVersion ?? CURRENT_SCHEMA_VERSION;
  // Fails closed on a version the graph never declares, instead of Dexie
  // silently configuring only the versions it recognizes and this adapter
  // reporting the caller's unmet request back as if it had been honored.
  resolveAcceptableVersion(requestedVersion, graph);

  const onDiskVersion = await readOnDiskVersion(dependencies);
  if (newerSchemaPresent(requestedVersion, onDiskVersion)) {
    throw new Error(
      `NEWER_SCHEMA_PRESENT:requested ${requestedVersion} < on-disk ${onDiskVersion}`,
    );
  }

  const db = new Dexie(DATABASE_NAME, {
    indexedDB: dependencies.indexedDB,
    IDBKeyRange: dependencies.IDBKeyRange,
  });
  // Close this stale connection when another runtime context upgrades or
  // deletes the database; refusing to release would hang the other context.
  db.on('versionchange', () => {
    db.close();
    options.onVersionChange?.();
  });
  configureVersions(db, onDiskVersion, requestedVersion, graph);
  try {
    await db.open();
  } catch (error) {
    // A failed open leaves a Dexie instance with a live `versionchange`
    // subscription that nothing else will ever close; release it here.
    // This also catches a TOCTOU race between the `databases()` listing
    // above and this call: Dexie's own VersionError handling for that race
    // is to retry a versionless open rather than reject (see Dev Notes —
    // detecting that reliably would require reaching into Dexie's private
    // `idbdb` handle, which the boundary lint's unchecked-cast rule
    // correctly refuses to let production code do); a genuine open failure
    // for any other reason still propagates here undisguised.
    db.close();
    throw error;
  }

  return {
    dexie: db,
    requestedVersion,
    onDiskVersion,
    openedAtVersion: requestedVersion,
    get writable(): boolean {
      // Any older requested version was refused above, so a still-open handle
      // is writable by construction; a `versionchange` closure revokes it.
      return db.isOpen();
    },
    close: () => {
      db.close();
    },
  };
}

/**
 * Delete the durable database. Test rig teardown and recovery paths use this so
 * a failed or upgraded fixture does not leak across cases. `onBlocked` fires
 * (possibly more than once) while another open connection defers the delete;
 * the returned promise still only settles once the delete actually completes
 * or fails.
 */
export async function deleteDatabase(
  deps: DatabaseDependencies,
  onBlocked?: () => void,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = deps.indexedDB.deleteDatabase(DATABASE_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => {
      reject(request.error ?? new Error('DELETE_DATABASE_FAILED'));
    };
    request.onblocked = () => {
      onBlocked?.();
    };
  });
}

/**
 * Repository transaction convention entry point (AC 7, AD-3). Callers MUST:
 *   - declare every touched table in `storeNames`;
 *   - perform no unrelated asynchronous API or non-native Promise hop inside
 *     `scope` (Dexie auto-commits an idle transaction within a tick);
 *   - let any failure propagate — a throw aborts the whole transaction and no
 *     partial commit survives. Dexie has no API to detect a scope that
 *     swallows its own error and returns normally instead of propagating it;
 *     that discipline is enforced by review and the repository test suites
 *     each owning story adds, not by this entry point.
 * The scope runs inside Dexie's transaction zone, so `handle.dexie.table(...)`
 * reached within it participates in this transaction.
 */
export function runTransaction<U>(
  handle: DatabaseHandle,
  mode: TransactionMode,
  storeNames: readonly string[],
  scope: () => Promise<U> | U,
): Promise<U> {
  return handle.dexie.transaction(mode, [...storeNames], () => scope());
}

export type {IndexDescriptor, StoreDescriptor} from './schema';
