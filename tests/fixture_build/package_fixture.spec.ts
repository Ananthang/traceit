import {access, readFile} from 'node:fs/promises';
import {expect, test} from '@playwright/test';

test('AC-4 packaged manifest and review maps are present', async () => {
  const manifest: unknown = JSON.parse(
    await readFile('dist/extension/manifest.json', 'utf8'),
  );
  expect(manifest).toMatchObject({manifest_version: 3});
  await access('dist/extension/assets/service_worker.js.map');
  await access('dist/viewer/assets/viewer.js.map');
});
