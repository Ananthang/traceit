import {describe, expect, test} from 'vitest';

import {
  CURRENT_SCHEMA_VERSION,
  DATABASE_NAME,
  EVIDENCE_AUTHORITY,
  FORBIDDEN_SPECULATIVE_STORES,
  PRODUCTION_STORES,
  SCHEMA_GRAPH,
  TRANSACTION_GROUPS,
  assertGraphIsForwardOnlyAndOrdered,
  assertProductionGraphHead,
  assertProductionRegistryHasNoFeatureStores,
  schemaNodesUpTo,
  type SchemaVersionNode,
  type StoreDescriptor,
} from '../../src/infrastructure/persistence/indexeddb/schema';

function ephemeralStore(name: string): StoreDescriptor {
  return {
    name,
    keyPath: 'id',
    indexes: [],
    mutationPolicy: 'atomic-transactional',
    evidence: 'preference',
  };
}

describe('ARCH-43 AD-3 canonical IndexedDB registry ownership', () => {
  test('AD-3 owns the database name, current version, and evidence authority', () => {
    expect(DATABASE_NAME).toBe('tracet');
    expect(CURRENT_SCHEMA_VERSION).toBe(1);
    expect(EVIDENCE_AUTHORITY).toBe('indexeddb');
  });

  test('AD-3 the production store registry is empty in Story 1.2', () => {
    expect(PRODUCTION_STORES).toEqual([]);
    expect(TRANSACTION_GROUPS).toEqual([]);
    expect(() => assertProductionRegistryHasNoFeatureStores()).not.toThrow();
  });

  test('AC-6 none of the reserved future feature stores exist in production', () => {
    const productionNames = new Set<string>(
      PRODUCTION_STORES.map((store) => store.name),
    );
    for (const forbidden of FORBIDDEN_SPECULATIVE_STORES) {
      expect(productionNames.has(forbidden)).toBe(false);
    }
  });

  test('AC-6 a speculative store in the production registry is rejected', () => {
    const speculative = [...PRODUCTION_STORES, ephemeralStore('sessions')];
    expect(() =>
      assertProductionRegistryHasNoFeatureStores(speculative),
    ).toThrowError(/SPECULATIVE_STORE:sessions/u);
  });

  test('AD-3 a non-reserved store does not trip the speculative-store guard', () => {
    // A later story is expected to add real, non-reserved stores to the
    // registry; the guard must keep accepting the registry once that happens
    // and only reject the explicitly reserved names.
    expect(() =>
      assertProductionRegistryHasNoFeatureStores([ephemeralStore('harmless')]),
    ).not.toThrow();
  });
});

describe('AD-11 forward-only migration graph invariants', () => {
  test('AD-11 the production graph is forward-only, ordered, and contiguous', () => {
    expect(() => assertGraphIsForwardOnlyAndOrdered()).not.toThrow();
    expect(SCHEMA_GRAPH.length).toBe(1);
    expect(SCHEMA_GRAPH[0]?.version).toBe(1);
    expect(SCHEMA_GRAPH[0]?.upgradeFrom).toBe(null);
    expect(schemaNodesUpTo(1)).toEqual(SCHEMA_GRAPH);
  });

  test('AD-11 rejects an empty graph', () => {
    expect(() => assertGraphIsForwardOnlyAndOrdered([])).toThrowError(
      /SCHEMA_GRAPH_EMPTY/u,
    );
  });

  test('AD-11 rejects a genesis node that carries a non-null upgrade edge', () => {
    const bad: SchemaVersionNode[] = [{version: 1, upgradeFrom: 0, stores: []}];
    expect(() => assertGraphIsForwardOnlyAndOrdered(bad)).toThrowError(
      /SCHEMA_GENESIS_UPGRADE_FROM_NOT_NULL/u,
    );
  });

  test('AD-11 rejects a non-genesis node with a null upgrade edge', () => {
    const bad: SchemaVersionNode[] = [
      {version: 1, upgradeFrom: null, stores: []},
      {version: 2, upgradeFrom: null, stores: []},
    ];
    expect(() => assertGraphIsForwardOnlyAndOrdered(bad)).toThrowError(
      /SCHEMA_NON_GENESIS_HAS_NULL_UPGRADE_FROM:2/u,
    );
  });

  test('AD-11 rejects an out-of-order version sequence', () => {
    const bad: SchemaVersionNode[] = [
      {version: 1, upgradeFrom: null, stores: []},
      {version: 3, upgradeFrom: 1, stores: []},
      {version: 2, upgradeFrom: 3, stores: []},
    ];
    expect(() => assertGraphIsForwardOnlyAndOrdered(bad)).toThrowError(
      /SCHEMA_VERSION_OUT_OF_ORDER:2/u,
    );
  });

  test('AD-11 rejects a broken (non-contiguous) upgrade edge', () => {
    const bad: SchemaVersionNode[] = [
      {version: 1, upgradeFrom: null, stores: []},
      {version: 2, upgradeFrom: 1, stores: []},
      {version: 3, upgradeFrom: 1, stores: []},
    ];
    expect(() => assertGraphIsForwardOnlyAndOrdered(bad)).toThrowError(
      /SCHEMA_UPGRADE_EDGE_BROKEN:1->3/u,
    );
  });

  test('AD-11 rejects a non-integer schema version', () => {
    const bad = [
      {version: 1.5, upgradeFrom: null, stores: []},
    ] as unknown as SchemaVersionNode[];
    expect(() => assertGraphIsForwardOnlyAndOrdered(bad)).toThrowError(
      /SCHEMA_VERSION_NON_INTEGER:1\.5/u,
    );
  });

  test('AD-11 rejects a graph whose head does not match the current schema version', () => {
    const bad: SchemaVersionNode[] = [
      {version: 1, upgradeFrom: null, stores: []},
      {version: 2, upgradeFrom: 1, stores: []},
    ];
    expect(() => assertProductionGraphHead(bad)).toThrowError(
      /SCHEMA_GRAPH_HEAD_MISMATCH:2:1/u,
    );
    expect(() => assertProductionGraphHead(SCHEMA_GRAPH)).not.toThrow();
    expect(() => assertProductionGraphHead([])).toThrowError(
      /SCHEMA_GRAPH_EMPTY/u,
    );
  });

  test('AD-11 schemaNodesUpTo filters strictly by integer version', () => {
    const graph: SchemaVersionNode[] = [
      {version: 1, upgradeFrom: null, stores: []},
      {version: 2, upgradeFrom: 1, stores: [ephemeralStore('items')]},
    ];
    expect(schemaNodesUpTo(1, graph).map((n) => n.version)).toEqual([1]);
    expect(schemaNodesUpTo(2, graph).map((n) => n.version)).toEqual([1, 2]);
  });
});
