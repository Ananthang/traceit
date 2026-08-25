import {indexedDB, IDBKeyRange} from 'fake-indexeddb';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';

import {
  deleteDatabase,
  openDatabase,
  runTransaction,
  type DatabaseDependencies,
} from '../../src/infrastructure/persistence/indexeddb/database';
import {
  __test_seams,
  assertNoDowngradeWrite,
  installMigration,
  newerSchemaPresent,
  planUpgrade,
  resolveAcceptableVersion,
  validateMigrationGraph,
  type MigrationTransaction,
} from '../../src/infrastructure/persistence/migrations/registry';

import {
  CURRENT_SCHEMA_VERSION,
  DATABASE_NAME,
  type SchemaVersionNode,
  type StoreDescriptor,
} from '../../src/infrastructure/persistence/indexeddb/schema';

const {resetAllMigrations, resetMigration} = __test_seams;

const deps: DatabaseDependencies = {indexedDB, IDBKeyRange};

function ephemeralStore(
  name: string,
  evidence: 'evidence' | 'preference' = 'preference',
): StoreDescriptor {
  return {
    name,
    keyPath: 'id',
    indexes: [],
    mutationPolicy: 'atomic-transactional',
    evidence,
  };
}

type Item = {id: string; value?: string};

function ephemeralGraph(
  versions: ReadonlyArray<{
    version: number;
    stores: readonly StoreDescriptor[];
  }>,
): readonly SchemaVersionNode[] {
  return versions.map((entry, index) => ({
    version: entry.version,
    stores: entry.stores,
    upgradeFrom: index === 0 ? null : (versions[index - 1]?.version ?? null),
  }));
}

async function versionOnDisk(): Promise<number> {
  const listing = await deps.indexedDB.databases();
  const found = listing.find((database) => database.name === DATABASE_NAME);
  return found === undefined ? 0 : (found.version ?? 0) / 10;
}

describe('ARCH-43 repository initialization and empty upgrade (AD-3, AD-11)', () => {
  beforeEach(async () => {
    await deleteDatabase(deps);
    resetAllMigrations();
  });
  afterEach(async () => {
    resetAllMigrations();
    await deleteDatabase(deps);
  });

  test('AD-3 initializes an empty database at the current schema version', async () => {
    const handle = await openDatabase({dependencies: deps});
    expect(handle.dexie.verno).toBe(CURRENT_SCHEMA_VERSION);
    // A fresh durable database reports a zero prior head; the open promotes it.
    expect(handle.onDiskVersion).toBe(0);
    expect(handle.openedAtVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(handle.writable).toBe(true);
    expect(handle.dexie.tables.length).toBe(9);
    expect(handle.dexie.tables[0]?.name).toBe('consents');
    handle.close();
  });

  test('AD-11 an empty upgrade (no stores, no migrations) opens cleanly', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: []},
      {version: 2, stores: []},
    ]);
    const handle = await openDatabase({
      dependencies: deps,
      requestedVersion: 2,
      graph,
    });
    expect(handle.dexie.verno).toBe(2);
    expect(handle.dexie.tables).toEqual([]);
    handle.close();
  });

  test('AD-11 upgrade ordering applies registered migrations in ascending version', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {version: 2, stores: [ephemeralStore('items')]},
      {version: 3, stores: [ephemeralStore('items'), ephemeralStore('tags')]},
    ]);
    // Dexie only runs upgrades when an existing lower-version DB is promoted,
    // so seed a v1 database first, then register migrations and upgrade to v3.
    const seed = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
    });
    seed.close();

    const sequence: string[] = [];
    installMigration(2, () => {
      sequence.push('v2');
    });
    installMigration(3, () => {
      sequence.push('v3');
    });
    const handle = await openDatabase({
      dependencies: deps,
      requestedVersion: 3,
      graph,
    });
    expect(sequence).toEqual(['v2', 'v3']);
    expect(handle.dexie.verno).toBe(3);
    expect(handle.dexie.tables.map((table) => table.name).sort()).toEqual([
      'items',
      'tags',
    ]);
    handle.close();
  });

  test('AD-11 planUpgrade refuses to plan a downgrade', () => {
    const graph = ephemeralGraph([
      {version: 1, stores: []},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    expect(() => planUpgrade(2, 1, graph)).toThrowError(
      /PLAN_DOWNGRADE_REQUESTED:2->1/u,
    );
  });

  test('AD-11 migration registration and plan inputs fail closed', () => {
    expect(() => installMigration(1.5, () => undefined)).toThrowError(
      /MIGRATION_VERSION_NON_INTEGER:1\.5/u,
    );
    expect(() => installMigration(1, () => undefined)).toThrowError(
      /MIGRATION_FOR_GENESIS_FORBIDDEN:1/u,
    );
    expect(() => planUpgrade(-1, 1)).toThrowError(/PLAN_FROM_NON_INTEGER:-1/u);
    expect(() => planUpgrade(0, 1.5)).toThrowError(/PLAN_TO_NON_INTEGER:1\.5/u);
    expect(planUpgrade(0, 1)).toEqual([]);

    const graph = ephemeralGraph([
      {version: 1, stores: []},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    const migration = () => undefined;
    installMigration(2, migration);
    expect(planUpgrade(0, 2, graph)).toEqual([{node: graph[1], migration}]);
    expect(planUpgrade(2, 2, graph)).toEqual([]);
    expect(() => validateMigrationGraph(graph)).not.toThrow();
  });

  test('AD-11 acceptable-version resolution validates input against the graph', () => {
    expect(resolveAcceptableVersion(CURRENT_SCHEMA_VERSION)).toBe(
      CURRENT_SCHEMA_VERSION,
    );
    expect(() => resolveAcceptableVersion(0)).toThrowError(
      /REQUESTED_VERSION_NON_INTEGER:0/u,
    );
    // The default (production) graph only declares version 1; a version the
    // graph never declares fails closed instead of silently resolving to a
    // lower version and reporting the unmet request as satisfied.
    expect(() => resolveAcceptableVersion(99)).toThrowError(
      /REQUESTED_VERSION_UNKNOWN:99/u,
    );
    const graph = ephemeralGraph([
      {version: 1, stores: []},
      {version: 2, stores: []},
    ]);
    expect(resolveAcceptableVersion(2, graph)).toBe(2);
    expect(() => resolveAcceptableVersion(3, graph)).toThrowError(
      /REQUESTED_VERSION_UNKNOWN:3/u,
    );
  });

  test('AD-11 installMigration refuses to silently replace an installed migration', () => {
    installMigration(2, () => undefined);
    expect(() => installMigration(2, () => undefined)).toThrowError(
      /MIGRATION_ALREADY_INSTALLED:2/u,
    );
  });

  test('AD-3 index descriptors are rendered strictly', async () => {
    const indexedStore: StoreDescriptor = {
      ...ephemeralStore('items'),
      indexes: [
        {name: 'kind', keyPath: 'kind', unique: false},
        {name: 'slug', keyPath: 'slug', unique: true},
      ],
    };
    const handle = await openDatabase({
      requestedVersion: 1,
      dependencies: deps,
      graph: ephemeralGraph([{version: 1, stores: [indexedStore]}]),
    });
    expect(handle.dexie.table('items').schema.indexes).toHaveLength(2);
    handle.close();

    const mismatched: StoreDescriptor = {
      ...ephemeralStore('bad'),
      indexes: [{name: 'by_kind', keyPath: 'kind', unique: false}],
    };
    await expect(
      openDatabase({
        requestedVersion: 1,
        dependencies: deps,
        graph: ephemeralGraph([{version: 1, stores: [mismatched]}]),
      }),
    ).rejects.toThrowError(/DEXIE_INDEX_NAME_KEYPATH_MISMATCH/u);
  });

  test('AD-11 open rejects a non-integer requested version', async () => {
    await expect(
      openDatabase({dependencies: deps, requestedVersion: 1.5}),
    ).rejects.toThrowError(/REQUESTED_VERSION_NON_INTEGER:1\.5/u);
  });

  test('AD-11 validateMigrationGraph accepts the production graph', () => {
    expect(() => validateMigrationGraph()).not.toThrow();
  });
});

describe('ARCH-43 atomic abort preserves prior data (AD-3, AD-11, ARCH-43)', () => {
  beforeEach(async () => {
    await deleteDatabase(deps);
    resetAllMigrations();
  });
  afterEach(async () => {
    resetAllMigrations();
    await deleteDatabase(deps);
  });

  test('ARCH-43 a failing upgrade aborts atomically and leaves prior data intact', async () => {
    const graphV1 = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items', 'evidence')]},
    ]);
    const handle1 = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph: graphV1,
    });
    await handle1.dexie.table<Item>('items').put({id: 'prior', value: 'kept'});
    handle1.close();

    const graphV2 = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items', 'evidence')]},
      {version: 2, stores: [ephemeralStore('items', 'evidence')]},
    ]);
    installMigration(2, async (tx: MigrationTransaction) => {
      const store = tx.table('items');
      const before = await store.get('prior');
      if (before === undefined) {
        throw new Error('PRIOR_DATA_MISSING_BEFORE_ABORT');
      }
      throw new Error('INTENTIONAL_UPGRADE_FAILURE');
    });

    await expect(
      openDatabase({dependencies: deps, requestedVersion: 2, graph: graphV2}),
    ).rejects.toThrowError(/INTENTIONAL_UPGRADE_FAILURE/u);

    expect(await versionOnDisk()).toBe(1);

    const reopened = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph: graphV1,
    });
    const preserved = await reopened.dexie.table<Item>('items').get('prior');
    expect(preserved).toEqual({id: 'prior', value: 'kept'});
    reopened.close();
  });

  test('ARCH-43 resetMigration restores fail-closed behavior', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {version: 2, stores: [ephemeralStore('items'), ephemeralStore('tags')]},
    ]);
    const seed = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
    });
    seed.close();

    installMigration(2, () => {
      throw new Error('SHOULD_NOT_RUN');
    });
    resetMigration(2);
    // Upgrading v1 -> v2 runs the v2 upgrade edge; with the migration reset,
    // no throwing callback fires and the upgrade succeeds.
    const handle = await openDatabase({
      dependencies: deps,
      requestedVersion: 2,
      graph,
    });
    expect(handle.dexie.verno).toBe(2);
    expect(handle.dexie.tables.map((table) => table.name).sort()).toEqual([
      'items',
      'tags',
    ]);
    handle.close();
  });
});

describe('ARCH-43 newer-schema detection and downgrade-write refusal (AD-11)', () => {
  beforeEach(async () => {
    await deleteDatabase(deps);
    resetAllMigrations();
  });
  afterEach(async () => {
    resetAllMigrations();
    await deleteDatabase(deps);
  });

  test('AD-11 newerSchemaPresent detects an on-disk version ahead of request', () => {
    expect(newerSchemaPresent(1, 2)).toBe(true);
    expect(newerSchemaPresent(2, 2)).toBe(false);
    expect(newerSchemaPresent(2, 1)).toBe(false);
  });

  test('AD-11 assertNoDowngradeWrite refuses writing under an older schema', () => {
    expect(() => assertNoDowngradeWrite(1, 2)).toThrowError(
      /DOWNGRADE_WRITE_REFUSED:1<2/u,
    );
    expect(() => assertNoDowngradeWrite(2, 2)).not.toThrow();
    expect(() => assertNoDowngradeWrite(3, 2)).not.toThrow();
  });

  test('AD-11 opening at an older version than durable refuses and never downgrades', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: []},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    const atV2 = await openDatabase({
      dependencies: deps,
      requestedVersion: 2,
      graph,
    });
    atV2.close();
    expect(await versionOnDisk()).toBe(2);

    const graphV1 = ephemeralGraph([{version: 1, stores: []}]);
    await expect(
      openDatabase({dependencies: deps, requestedVersion: 1, graph: graphV1}),
    ).rejects.toThrowError(/NEWER_SCHEMA_PRESENT:requested 1 < on-disk 2/u);

    expect(await versionOnDisk()).toBe(2);
  });
});

describe('ARCH-43 connection cleanup and separation of authorities (AD-3, AD-11)', () => {
  beforeEach(async () => {
    await deleteDatabase(deps);
    resetAllMigrations();
  });
  afterEach(async () => {
    resetAllMigrations();
    await deleteDatabase(deps);
  });

  test('AD-3 close releases the connection so the database can be reopened', async () => {
    const first = await openDatabase({dependencies: deps});
    first.close();
    expect(first.dexie.isOpen()).toBe(false);
    const second = await openDatabase({dependencies: deps});
    expect(second.dexie.isOpen()).toBe(true);
    second.close();
  });

  test('AD-3 a closed connection on a versionchange event lets another context delete', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    const holder = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
    });
    // A second context opens at a higher version; the holder registered a
    // versionchange handler that closes it, so the upgrade is not blocked.
    const upgrader = await openDatabase({
      dependencies: deps,
      requestedVersion: 2,
      graph,
    });
    expect(upgrader.dexie.verno).toBe(2);
    upgrader.close();
    holder.close();
  });

  test('AD-3 delete surfaces native and fallback request failures', async () => {
    function failingDependencies(
      error: DOMException | null,
    ): DatabaseDependencies {
      const request: {
        error: DOMException | null;
        onerror: ((event: Event) => unknown) | null;
        onblocked: ((event: Event) => unknown) | null;
      } = {error, onerror: null, onblocked: null};
      const factory = {
        deleteDatabase: () => {
          queueMicrotask(() => {
            request.onblocked?.(new Event('blocked'));
            request.onerror?.(new Event('error'));
          });
          return request as unknown as IDBOpenDBRequest;
        },
      } as unknown as IDBFactory;
      return {indexedDB: factory, IDBKeyRange};
    }

    await expect(
      deleteDatabase(
        failingDependencies(new DOMException('native delete failure')),
      ),
    ).rejects.toThrowError(/native delete failure/u);
    await expect(
      deleteDatabase(failingDependencies(null)),
    ).rejects.toThrowError(/DELETE_DATABASE_FAILED/u);
  });

  test('AD-3 missing durable version metadata is treated as an unopened database', async () => {
    const factory: IDBFactory = {
      cmp: indexedDB.cmp.bind(indexedDB),
      databases: () => Promise.resolve([{name: DATABASE_NAME}]),
      deleteDatabase: indexedDB.deleteDatabase.bind(indexedDB),
      open: indexedDB.open.bind(indexedDB),
    };
    const handle = await openDatabase({
      dependencies: {indexedDB: factory, IDBKeyRange},
    });
    expect(handle.onDiskVersion).toBe(0);
    handle.close();
  });

  test('AD-3 a non-Dexie-shaped raw version fails closed', async () => {
    const factory: IDBFactory = {
      cmp: indexedDB.cmp.bind(indexedDB),
      databases: () => Promise.resolve([{name: DATABASE_NAME, version: 13}]),
      deleteDatabase: indexedDB.deleteDatabase.bind(indexedDB),
      open: indexedDB.open.bind(indexedDB),
    };
    await expect(
      openDatabase({dependencies: {indexedDB: factory, IDBKeyRange}}),
    ).rejects.toThrowError(/ON_DISK_VERSION_NOT_DEXIE_SHAPED:13/u);
  });

  test('AD-3 onVersionChange signals callers when a remote context closes the handle', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    let signaled = false;
    const holder = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
      onVersionChange: () => {
        signaled = true;
      },
    });
    expect(holder.writable).toBe(true);
    const upgrader = await openDatabase({
      dependencies: deps,
      requestedVersion: 2,
      graph,
    });
    expect(signaled).toBe(true);
    expect(holder.writable).toBe(false);
    upgrader.close();
  });

  test('AD-3 deleteDatabase reports onBlocked before the delete eventually succeeds', async () => {
    const request: {
      onsuccess: (() => void) | null;
      onerror: ((event: Event) => unknown) | null;
      onblocked: (() => void) | null;
    } = {onsuccess: null, onerror: null, onblocked: null};
    const factory = {
      deleteDatabase: () => {
        queueMicrotask(() => {
          request.onblocked?.();
          request.onblocked?.();
          request.onsuccess?.();
        });
        return request as unknown as IDBOpenDBRequest;
      },
    } as unknown as IDBFactory;

    let blockedCount = 0;
    await deleteDatabase({indexedDB: factory, IDBKeyRange}, () => {
      blockedCount += 1;
    });
    expect(blockedCount).toBe(2);
  });

  test('ARCH-43 a rejected open closes the Dexie instance instead of leaking its versionchange subscription', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {
        version: 2,
        stores: [{...ephemeralStore('items'), keyPath: 'differentKeyPath'}],
      },
    ]);
    const seed = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph: ephemeralGraph([{version: 1, stores: [ephemeralStore('items')]}]),
    });
    seed.close();

    // Changing a store's keyPath across versions is not a valid Dexie
    // upgrade; `db.open()` rejects, and the catch path must close the
    // instance rather than leave a live `versionchange` subscription with
    // nothing left to release it.
    let thrown: unknown;
    try {
      await openDatabase({dependencies: deps, requestedVersion: 2, graph});
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeDefined();

    // A closed instance no longer accepts further opens without recreating
    // it; re-opening cleanly here demonstrates the failed instance did not
    // hold the connection.
    const reopened = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph: ephemeralGraph([{version: 1, stores: [ephemeralStore('items')]}]),
    });
    expect(reopened.dexie.verno).toBe(1);
    reopened.close();
  });
});

describe('ARCH-43 repository transaction conventions and idempotent reopen (AC 7, AD-11)', () => {
  beforeEach(async () => {
    await deleteDatabase(deps);
    resetAllMigrations();
  });
  afterEach(async () => {
    resetAllMigrations();
    await deleteDatabase(deps);
  });

  test('AC-7 runTransaction commits every touched table atomically', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items'), ephemeralStore('tags')]},
    ]);
    const handle = await openDatabase({dependencies: deps, requestedVersion: 1, graph});
    await runTransaction(handle, 'rw', ['items', 'tags'], async () => {
      await handle.dexie.table<Item>('items').put({id: 'a', value: '1'});
      await handle.dexie.table<Item>('tags').put({id: 't', value: 'tag'});
    });
    const itemsCount = await handle.dexie.table<Item>('items').count();
    const tagsCount = await handle.dexie.table<Item>('tags').count();
    expect(itemsCount).toBe(1);
    expect(tagsCount).toBe(1);
    handle.close();
  });

  test('AC-7 a failing scope aborts the whole transaction with no partial commit', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items'), ephemeralStore('tags')]},
    ]);
    const handle = await openDatabase({dependencies: deps, requestedVersion: 1, graph});
    await expect(
      runTransaction(handle, 'rw', ['items', 'tags'], async () => {
        await handle.dexie.table<Item>('items').put({id: 'a', value: '1'});
        throw new Error('ROLLBACK_AFTER_FIRST_WRITE');
      }),
    ).rejects.toThrowError(/ROLLBACK_AFTER_FIRST_WRITE/u);
    expect(await handle.dexie.table<Item>('items').count()).toBe(0);
    handle.close();
  });

  test('AD-11 reopening at the same durable version is idempotent', async () => {
    const graph = ephemeralGraph([
      {version: 1, stores: [ephemeralStore('items')]},
      {version: 2, stores: [ephemeralStore('items')]},
    ]);
    const first = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
    });
    first.close();
    const repeated = await openDatabase({
      dependencies: deps,
      requestedVersion: 1,
      graph,
    });
    expect(repeated.dexie.verno).toBe(1);
    expect(repeated.onDiskVersion).toBe(1);
    repeated.close();
  });
});
