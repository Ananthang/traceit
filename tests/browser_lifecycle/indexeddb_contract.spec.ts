import {expect, test} from '@playwright/test';

/**
 * Story 1.2 AC 9 — a Playwright Chromium suite that proves the browser's
 * native IndexedDB semantics the persistence contract relies on (upgrade-abort
 * preservation, versionchange handling, close/reopen, newer-schema refusal)
 * by driving the REAL production adapter (`openDatabase`/`deleteDatabase`)
 * through the test harness bundled at `/test-harness/`
 * (`tests/browser_lifecycle/harness/harness.ts`), not a from-scratch
 * reimplementation of raw `indexedDB` calls. Deleting
 * `src/infrastructure/persistence/` breaks this suite.
 */

interface StoreDescriptor {
  name: string;
  keyPath: string;
  indexes: readonly {name: string; keyPath: string; unique: boolean}[];
  mutationPolicy: 'atomic-transactional' | 'append-only-immutable';
  evidence: 'evidence' | 'preference';
}

function itemsStore(): StoreDescriptor {
  return {
    name: 'items',
    keyPath: 'id',
    indexes: [],
    mutationPolicy: 'atomic-transactional',
    evidence: 'preference',
  };
}

test('ARCH-43 AD-3 upgrade-abort preserves representative prior data (production adapter)', async ({
  page,
}) => {
  await page.goto('/test-harness/');
  const result = await page.evaluate(
    async ([store]) => {
      const h = window.__persistenceHarness;
      await h.reset();
      const v1Graph = [{version: 1, upgradeFrom: null, stores: [store]}];
      const v2Graph = [
        ...v1Graph,
        {version: 2, upgradeFrom: 1, stores: [store]},
      ];

      await h.open('seed', 1, v1Graph);
      await h.put('seed', 'items', {id: 'prior', v: 'kept'});
      h.close('seed');

      h.registerThrowingMigration(2, 'INTENTIONAL_BROWSER_UPGRADE_FAILURE');
      const rejection = await h.openExpectingRejection('upgrader', 2, v2Graph);

      await h.open('reader', 1, v1Graph);
      const preserved = await h.get('reader', 'items', 'prior');
      h.close('reader');

      return {
        aborted: rejection.message.includes(
          'INTENTIONAL_BROWSER_UPGRADE_FAILURE',
        ),
        preserved,
      };
    },
    [itemsStore()] as const,
  );

  expect(result.aborted).toBe(true);
  expect(result.preserved).toEqual({id: 'prior', v: 'kept'});
});

test('ARCH-43 AD-11 a remote versionchange closes the stale connection (production adapter)', async ({
  page,
}) => {
  await page.goto('/test-harness/');
  const result = await page.evaluate(
    async ([store]) => {
      const h = window.__persistenceHarness;
      await h.reset();
      const v1Graph = [{version: 1, upgradeFrom: null, stores: [store]}];
      const v2Graph = [
        ...v1Graph,
        {version: 2, upgradeFrom: 1, stores: [store]},
      ];

      await h.open('holder', 1, v1Graph);
      const upgrader = await h.open('upgrader', 2, v2Graph);
      const holderOpenAfterUpgrade = h.isOpen('holder');
      h.close('upgrader');

      return {
        upgraderVersion: upgrader.openedAtVersion,
        holderOpenAfterUpgrade,
      };
    },
    [itemsStore()] as const,
  );

  expect(result.upgraderVersion).toBe(2);
  expect(result.holderOpenAfterUpgrade).toBe(false);
});

test('ARCH-43 AD-3 close/reopen returns the same durable version (production adapter)', async ({
  page,
}) => {
  await page.goto('/test-harness/');
  const result = await page.evaluate(
    async ([store]) => {
      const h = window.__persistenceHarness;
      await h.reset();
      const graph = [{version: 1, upgradeFrom: null, stores: [store]}];

      const first = await h.open('a', 1, graph);
      h.close('a');
      const second = await h.open('b', 1, graph);
      h.close('b');

      return {
        firstVersion: first.openedAtVersion,
        secondVersion: second.openedAtVersion,
        secondOnDisk: second.onDiskVersion,
      };
    },
    [itemsStore()] as const,
  );

  expect(result.firstVersion).toBe(1);
  expect(result.secondVersion).toBe(1);
  expect(result.secondOnDisk).toBe(1);
});

test('ARCH-43 AD-11 newer-schema refusal: opening below the durable version fails (production adapter)', async ({
  page,
}) => {
  await page.goto('/test-harness/');
  const result = await page.evaluate(async () => {
    const h = window.__persistenceHarness;
    await h.reset();
    const v1Graph = [{version: 1, upgradeFrom: null, stores: []}];
    const v2Graph = [...v1Graph, {version: 2, upgradeFrom: 1, stores: []}];

    const higher = await h.open('a', 2, v2Graph);
    h.close('a');

    const rejection = await h.openExpectingRejection('b', 1, v1Graph);

    const reader = await h.open('c', 2, v2Graph);
    h.close('c');

    return {
      higherVersion: higher.openedAtVersion,
      refusalMessage: rejection.message,
      durableVersion: reader.onDiskVersion,
    };
  });

  expect(result.higherVersion).toBe(2);
  expect(result.refusalMessage).toMatch(/NEWER_SCHEMA_PRESENT/u);
  expect(result.durableVersion).toBe(2);
});
