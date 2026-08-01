import {readFile} from 'node:fs/promises';
import {expect, test} from '@playwright/test';

test('AC-2 worker bundle registers synchronously without keepalive code', async () => {
  const worker = await readFile(
    'dist/extension/assets/service_worker.js',
    'utf8',
  );
  expect(worker).toContain('onInstalled.addListener');
  expect(worker).not.toMatch(/setInterval|keepalive|keepAlive/u);
});
