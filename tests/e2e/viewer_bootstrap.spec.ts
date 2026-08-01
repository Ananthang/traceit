import {expect, test} from '@playwright/test';

test('AC-2 standalone Viewer opens from local package assets', async ({
  page,
}) => {
  const remoteRequests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.hostname !== '127.0.0.1') remoteRequests.push(request.url());
  });
  await page.goto('/viewer/');
  await expect(page.getByRole('heading', {name: 'Viewer'})).toBeVisible();
  expect(remoteRequests).toEqual([]);
});
