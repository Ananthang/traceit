import { test } from './fixtures';

test('AC-1.8 consent → source selection → start capture reaches the service worker', async ({ context, extensionId }) => {
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/src/app/popup/index.html`);
  // affirm consent, press Start, assert the SW created an active session
});

test('AC-1.9 console evidence from a real page is persisted', async () => {
  // start capture, open a page, emit console.log, assert an event row lands in IndexedDB
});

test('AC-1.10 network evidence from a real fetch is persisted', async () => {
  // start capture, trigger fetch(), assert a network event row lands in IndexedDB
});

test('AC-1.14 HUD is injected and its elapsed timer ticks', async () => {
  // start capture, assert the HUD element exists in the page and elapsed advances
});

test('AC-1.17 stop finalizes the session and opens Review with real data', async () => {
  // stop, assert terminal status persisted and the review workspace renders the session title
});
