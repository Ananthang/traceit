import {expect, test} from '@playwright/test';

test('AC-4 Viewer records deterministic local performance evidence', async ({
  page,
}) => {
  await page.goto('/viewer/');
  const evidence = await page.evaluate(() => ({
    navigationEntries: performance.getEntriesByType('navigation').length,
    remoteResources: performance
      .getEntriesByType('resource')
      .map((entry) => new URL(entry.name).hostname)
      .filter((hostname) => hostname !== '127.0.0.1'),
  }));
  expect(evidence.navigationEntries).toBe(1);
  expect(evidence.remoteResources).toEqual([]);
});
