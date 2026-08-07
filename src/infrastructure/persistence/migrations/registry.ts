/**
 * Story 1.2 — forward-only migration graph executor and newer-schema / downgrade
 * policy. The graph data is owned by schema.ts; this module owns the logic that
 * applies, orders, and refuses migrations. It is browser/Dexie-neutral and
 * wants no adapter types here.
 */

import {
  SCHEMA_GRAPH,
  type SchemaVersionNode,
  assertGraphIsForwardOnlyAndOrdered,
  assertProductionGraphHead,
  schemaNodesUpTo,
} from '../indexeddb/schema';

export type {SchemaVersionNode} from '../indexeddb/schema';

/**
 * A minimal cross-store transaction surface migrations may touch. Migrations
 * run inside an IndexedDB upgrade transaction; throwing inside aborts it
 * atomically and preserves prior data. The concrete adapter (Dexie) satisfies
 * this shape structurally; production code imports no Dexie type here.
 */
export interface MigrationStore {
  put(value: unknown, key?: unknown): Promise<unknown>;
  get(key: unknown): Promise<unknown>;
  count(): Promise<number>;
  clear(): Promise<unknown>;
}

export interface MigrationTransaction {
  table(name: string): MigrationStore;
}

export type Migration = (tx: MigrationTransaction) => Promise<void> | void;

/**
 * A planned upgrade edge: the version being upgraded to and the registered
 * migration (if any) to run during that node's upgrade transaction.
 */
export interface PlannedUpgrade {
  readonly node: SchemaVersionNode;
  readonly migration: Migration | undefined;
}

const registeredMigrations = new Map<number, Migration>();

/**
 * Install a migration for a schema version. Owning feature stories register
 * their strict upgrade logic this way; Story 1.2 itself registers none. A
 * version may be installed exactly once — re-installing (accidentally
 * overwriting another story's upgrade logic) fails closed instead of silently
 * replacing it. Tests that need to reinstall go through `__test_seams`.
 */
export function installMigration(version: number, migration: Migration): void {
  if (!Number.isInteger(version) || version < 1) {
    throw new Error(`MIGRATION_VERSION_NON_INTEGER:${version}`);
  }
  if (version <= 1) {
    throw new Error(`MIGRATION_FOR_GENESIS_FORBIDDEN:${version}`);
  }
  if (registeredMigrations.has(version)) {
    throw new Error(`MIGRATION_ALREADY_INSTALLED:${version}`);
  }
  registeredMigrations.set(version, migration);
}

export function lookupMigration(version: number): Migration | undefined {
  return registeredMigrations.get(version);
}

// Deliberately NOT named `resetMigration`/`resetAllMigrations` at the top
// level: those names read as ordinary production API and invite an accidental
// production import that clears another story's registered upgrade. Grouping
// them under `__test_seams` makes every call site self-documenting and
// greppable as test-only, mirroring the protocol catalog's install/reset split.
export const __test_seams = {
  resetMigration: (version: number): void => {
    registeredMigrations.delete(version);
  },
  resetAllMigrations: (): void => {
    registeredMigrations.clear();
  },
};

/**
 * Plan the ordered upgrade edges from `fromVersion` (exclusive) up to and
 * including `toVersion`. The result is strictly increasing by integer version
 * and respects the forward-only graph declared in schema.ts.
 */
export function planUpgrade(
  fromVersion: number,
  toVersion: number,
  graph: readonly SchemaVersionNode[] | undefined = undefined,
): readonly PlannedUpgrade[] {
  assertGraphIsForwardOnlyAndOrdered(graph ?? SCHEMA_GRAPH);
  if (!Number.isInteger(fromVersion) || fromVersion < 0) {
    throw new Error(`PLAN_FROM_NON_INTEGER:${fromVersion}`);
  }
  if (!Number.isInteger(toVersion) || toVersion < 1) {
    throw new Error(`PLAN_TO_NON_INTEGER:${toVersion}`);
  }
  if (toVersion < fromVersion) {
    throw new Error(`PLAN_DOWNGRADE_REQUESTED:${fromVersion}->${toVersion}`);
  }
  const planned: PlannedUpgrade[] = [];
  for (const node of schemaNodesUpTo(toVersion, graph ?? SCHEMA_GRAPH)) {
    if (node.version <= fromVersion) continue;
    if (node.version === 1) continue;
    planned.push({node, migration: lookupMigration(node.version)});
  }
  return planned;
}

/**
 * Newer-schema detection: the on-disk database version is ahead of the version
 * requested by this context. The adapter must refuse to open and report this;
 * it never silently downgrades.
 */
export function newerSchemaPresent(
  requestedVersion: number,
  onDiskVersion: number,
): boolean {
  return onDiskVersion > requestedVersion;
}

/**
 * Downgrade-write refusal: writing under a schema older than the durable
 * on-disk version is forbidden. Evidence stays append-only and never rewrites
 * prior-version data through a narrower schema.
 */
export function assertNoDowngradeWrite(
  requestedVersion: number,
  onDiskVersion: number,
): void {
  if (requestedVersion < onDiskVersion) {
    throw new Error(
      `DOWNGRADE_WRITE_REFUSED:${requestedVersion}<${onDiskVersion}`,
    );
  }
}

/**
 * Confirm the requested schema version is one the graph actually declares.
 * Unlike a ceiling clamp, an unreachable requested version (e.g. asking for
 * version 99 against a one-node graph) fails closed instead of silently
 * opening at whatever lower version the graph happens to configure and then
 * reporting the caller's unmet request back as if it had been honored.
 */
export function resolveAcceptableVersion(
  requested: number,
  graph: readonly SchemaVersionNode[] = SCHEMA_GRAPH,
): number {
  if (!Number.isInteger(requested) || requested < 1) {
    throw new Error(`REQUESTED_VERSION_NON_INTEGER:${requested}`);
  }
  if (!graph.some((node) => node.version === requested)) {
    throw new Error(`REQUESTED_VERSION_UNKNOWN:${requested}`);
  }
  return requested;
}

/**
 * Validate the global production migration registry state for a clean open: the
 * graph is forward-only, the head matches the current schema version, and no
 * down-version migration is registered.
 */
export function validateMigrationGraph(
  graph: readonly SchemaVersionNode[] | undefined = undefined,
): void {
  const resolved = graph ?? SCHEMA_GRAPH;
  assertGraphIsForwardOnlyAndOrdered(resolved);
  // The head-matches-current invariant is a production property; only enforce
  // it for the production graph, not for test-only ephemeral graph overrides.
  if (graph === undefined) {
    assertProductionGraphHead(resolved);
  }
}
