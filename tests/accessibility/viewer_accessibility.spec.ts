import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';

test('AC-4 Viewer bootstrap has no automated accessibility violations', async ({
  page,
}) => {
  await page.goto('/viewer/');
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations).toEqual([]);
});
