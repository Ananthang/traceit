/**
 * Story 1.2 — canonical IndexedDB schema registry owner.
 *
 * This module is the sole owner of the database name, schema versions, store
 * names, key paths, indexes, transaction groups, mutation policies, upgrade
 * edges, and the forward-only migration graph. Every database definition,
 * adapter, repository, and migration imports its types and data. It is a pure,
 * browser/Dexie-neutral data source: it never imports Dexie, IndexedDB, Chrome,
 * or the DOM.
 */

import {
  EVIDENCE_AUTHORITY,
  FORBIDDEN_SPECULATIVE_STORES,
  type EvidenceAuthority,
  type ForbiddenSpeculativeStore,
} from '../evidence_authority';

export const DATABASE_NAME = 'tracet';
export const CURRENT_SCHEMA_VERSION = 7;

/**
 * IndexedDB is the only durable evidence authority. `chrome.storage.local` is a
 * separate adapter permitted only for non-evidence preferences and install-
 * scoped notice acknowledgements (see chrome_storage/preferences_notices.ts).
 */
export {EVIDENCE_AUTHORITY};

export type {EvidenceAuthority};

export type MutationPolicy = 'append-only-immutable' | 'atomic-transactional';

export type EvidenceFlag = 'evidence' | 'preference';

export interface IndexDescriptor {
  readonly name: string;
  readonly keyPath: string;
  readonly unique: boolean;
}

export interface StoreDescriptor {
  readonly name: string;
  readonly keyPath: string;
  readonly indexes: readonly IndexDescriptor[];
  readonly mutationPolicy: MutationPolicy;
  readonly evidence: EvidenceFlag;
}

export interface TransactionGroup {
  readonly name: string;
  readonly stores: readonly string[];
}

/**
 * A single node in the forward-only migration graph. `upgradeFrom` is the
 * integer schema version this edge upgrades from, or `null` for the genesis
 * node. Edges are contiguous and strictly increasing.
 */
export interface SchemaVersionNode {
  readonly version: number;
  readonly upgradeFrom: number | null;
  readonly stores: readonly StoreDescriptor[];
}

/**
 * The production store registry. Story 1.2 deliberately creates the registry
 * and extension mechanisms (AC 5, AD-3, AD-11) but creates NO production
 * feature stores (AC 6). Every future feature store is reserved for its owning
 * story; it must not appear here until that story supplies its descriptor.
 */
export const PRODUCTION_STORES: readonly StoreDescriptor[] = Object.freeze([{
    name: 'consents',
    keyPath: 'id',
    indexes: [{ name: 'timestamp', keyPath: 'timestamp', unique: false }],
    mutationPolicy: 'append-only-immutable',
    evidence: 'evidence',
  },
  {
    name: 'clock_calibrations',
    keyPath: 'id',
    indexes: [{ name: 'monotonicTime', keyPath: 'monotonicTime', unique: false }],
    mutationPolicy: 'append-only-immutable',
    evidence: 'evidence',
  },
  {
    name: 'session_pause_boundaries',
    keyPath: 'id',
    indexes: [{ name: 'pausedAtOffset', keyPath: 'pausedAtOffset', unique: false }],
    mutationPolicy: 'atomic-transactional',
    evidence: 'evidence',
  },
  {
    name: 'sessions',
    keyPath: 'id',
    indexes: [{ name: 'startedAt', keyPath: 'startedAt', unique: false }],
    mutationPolicy: 'atomic-transactional',
    evidence: 'evidence',
  },
  {
    name: 'streamHealth',
    keyPath: 'id',
    indexes: [{ name: 'sessionId', keyPath: 'sessionId', unique: false }],
    mutationPolicy: 'atomic-transactional',
    evidence: 'evidence',
  }
,
  {
    name: 'events',
    keyPath: 'id',
    indexes: [
      { name: 'metadata.sessionId', keyPath: 'metadata.sessionId', unique: false },
      { name: 'metadata.sessionOffset', keyPath: 'metadata.sessionOffset', unique: false }
    ],
    mutationPolicy: 'append-only-immutable',
    evidence: 'evidence',
  },
  {
    name: 'mediaChunks',
    keyPath: 'id',
    indexes: [{ name: 'sessionId', keyPath: 'sessionId', unique: false }],
    mutationPolicy: 'append-only-immutable',
    evidence: 'evidence',
  },
  {
    name: 'producerWatermarks',
    keyPath: 'id',
    indexes: [{ name: 'sessionId', keyPath: 'sessionId', unique: false }],
    mutationPolicy: 'atomic-transactional',
    evidence: 'evidence',
  },
  {
    name: 'gapJournal',
    keyPath: 'id',
    indexes: [
      { name: 'sessionId', keyPath: 'sessionId', unique: false },
      { name: 'producerId', keyPath: 'producerId', unique: false }
    ],
    mutationPolicy: 'append-only-immutable',
    evidence: 'evidence',
  }
]);

/**
 * Transaction groups define which stores participate in atomic mutations.
 * Empty in Story 1.2 because there are no production stores yet.
 */
export const TRANSACTION_GROUPS: readonly TransactionGroup[] = Object.freeze(
  [],
);

/**
 * The forward-only migration graph. Genesis is version 1 with no upgrade edge
 * and no stores. Later stories append strictly increasing integer nodes with a
 * contiguous `upgradeFrom` edge; downgrade nodes are never permitted.
 */
export const SCHEMA_GRAPH: readonly SchemaVersionNode[] = Object.freeze([
  {version: 1, upgradeFrom: null, stores: []},
  {version: 2, upgradeFrom: 1, stores: [{ name: 'consents', keyPath: 'id', indexes: [{ name: 'timestamp', keyPath: 'timestamp', unique: false }], mutationPolicy: 'append-only-immutable', evidence: 'evidence' }]}, {version: 3, upgradeFrom: 2, stores: [{ name: 'clock_calibrations', keyPath: 'id', indexes: [{ name: 'monotonicTime', keyPath: 'monotonicTime', unique: false }], mutationPolicy: 'append-only-immutable', evidence: 'evidence' }, { name: 'session_pause_boundaries', keyPath: 'id', indexes: [{ name: 'pausedAtOffset', keyPath: 'pausedAtOffset', unique: false }], mutationPolicy: 'atomic-transactional', evidence: 'evidence' }]}, {version: 4, upgradeFrom: 3, stores: [{ name: 'sessions', keyPath: 'id', indexes: [{ name: 'startedAt', keyPath: 'startedAt', unique: false }], mutationPolicy: 'atomic-transactional', evidence: 'evidence' }, { name: 'streamHealth', keyPath: 'id', indexes: [{ name: 'sessionId', keyPath: 'sessionId', unique: false }], mutationPolicy: 'atomic-transactional', evidence: 'evidence' }]}, {version: 5, upgradeFrom: 4, stores: [{ name: 'events', keyPath: 'id', indexes: [{ name: 'metadata.sessionId', keyPath: 'metadata.sessionId', unique: false }, { name: 'metadata.sessionOffset', keyPath: 'metadata.sessionOffset', unique: false }], mutationPolicy: 'append-only-immutable', evidence: 'evidence' }]}, {version: 6, upgradeFrom: 5, stores: [{ name: 'mediaChunks', keyPath: 'id', indexes: [{ name: 'sessionId', keyPath: 'sessionId', unique: false }], mutationPolicy: 'append-only-immutable', evidence: 'evidence' }]}, {version: 7, upgradeFrom: 6, stores: PRODUCTION_STORES},
]);

/**
 * The future feature stores that Story 1.2 must not create. They are reserved
 * for their owning stories; producing any of them now would be speculative
 * production truth the architecture forbids before its feature story lands.
 */
export {FORBIDDEN_SPECULATIVE_STORES};

export type {ForbiddenSpeculativeStore};

/**
 * Assert the production registry contains none of the reserved future feature
 * stores. Ephemeral test-only descriptors live outside the production registry
 * (in tests) and never pass through this check. Story 1.2 additionally keeps
 * `PRODUCTION_STORES` empty by construction (AC 6); this function only checks
 * the reserved-name invariant, so it keeps working once a later story adds its
 * own, non-reserved store to the registry.
 */
export function assertProductionRegistryHasNoFeatureStores(
  stores: readonly StoreDescriptor[] = PRODUCTION_STORES,
): void {
  const names = new Set<string>(stores.map((store) => store.name));
  for (const forbidden of FORBIDDEN_SPECULATIVE_STORES) {
    if (names.has(forbidden)) {
      throw new Error(`SPECULATIVE_STORE:${forbidden}`);
    }
  }
}

/**
 * Assert the schema graph is forward-only, integer-ordered, contiguous, and
 * that only the genesis node has a null upgrade edge. This is the schema-owner
 * invariant; the migration registry enforces it on every open.
 */
export function assertGraphIsForwardOnlyAndOrdered(
  graph: readonly SchemaVersionNode[] = SCHEMA_GRAPH,
): void {
  if (graph.length === 0) {
    throw new Error('SCHEMA_GRAPH_EMPTY');
  }
  let previous: number | null = null;
  let index = 0;
  for (const node of graph) {
    if (!Number.isInteger(node.version) || node.version < 1) {
      throw new Error(`SCHEMA_VERSION_NON_INTEGER:${node.version}`);
    }
    if (previous !== null && node.version <= previous) {
      throw new Error(`SCHEMA_VERSION_OUT_OF_ORDER:${node.version}`);
    }
    if (index === 0) {
      if (node.upgradeFrom !== null) {
        throw new Error('SCHEMA_GENESIS_UPGRADE_FROM_NOT_NULL');
      }
    } else {
      if (node.upgradeFrom === null) {
        throw new Error(
          `SCHEMA_NON_GENESIS_HAS_NULL_UPGRADE_FROM:${node.version}`,
        );
      }
      if (node.upgradeFrom !== previous) {
        throw new Error(
          `SCHEMA_UPGRADE_EDGE_BROKEN:${node.upgradeFrom}->${node.version}`,
        );
      }
    }
    previous = node.version;
    index += 1;
  }
}

/**
 * Production invariant: the head of the production graph must equal the
 * current schema version. This is only meaningful for the production graph,
 * not for test-only ephemeral graphs that deliberately declare future edges.
 */
export function assertProductionGraphHead(
  graph: readonly SchemaVersionNode[],
): void {
  if (graph.length === 0) {
    throw new Error('SCHEMA_GRAPH_EMPTY');
  }
  const head = graph.reduce((_previous, node) => node);
  if (head.version !== CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `SCHEMA_GRAPH_HEAD_MISMATCH:${head.version}:${CURRENT_SCHEMA_VERSION}`,
    );
  }
}

/**
 * Resolve the contiguous, strictly increasing node sequence for a requested
 * schema version. Pure data: the migration registry and database adapter both
 * use this so the ordering is owned in exactly one place.
 */
export function schemaNodesUpTo(
  version: number,
  graph: readonly SchemaVersionNode[] = SCHEMA_GRAPH,
): readonly SchemaVersionNode[] {
  return graph.filter((node) => node.version <= version);
}
