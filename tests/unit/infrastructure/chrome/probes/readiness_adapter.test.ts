import {afterEach, describe, expect, test, vi} from 'vitest';

import {ChromeReadinessAdapter} from '../../../../../src/infrastructure/chrome/probes/readiness_adapter';

function setChrome(value: unknown): void {
  (globalThis as {chrome?: unknown}).chrome = value;
}

describe('ChromeReadinessAdapter', () => {
  afterEach(() => {
    setChrome(undefined);
  });

  describe('probeCurrentTab', () => {
    test('reports unavailable when chrome.tabs.query is missing', async () => {
      setChrome({});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({error: 'unavailable'});
    });

    test('reports unavailable when there is no active tab or url', async () => {
      setChrome({tabs: {query: vi.fn().mockResolvedValue([])}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({error: 'unavailable'});
    });

    test.each([
      ['chrome://extensions/'],
      ['chrome-extension://abcdefg/popup.html'],
      ['edge://settings/'],
      ['about:blank'],
      ['https://chrome.google.com/webstore/detail/x'],
    ])('reports restricted for %s', async (url) => {
      setChrome({tabs: {query: vi.fn().mockResolvedValue([{url}])}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({error: 'restricted'});
    });

    test('returns the tab title and sanitized host for an ordinary page', async () => {
      setChrome({
        tabs: {
          query: vi.fn().mockResolvedValue([{url: 'https://example.com/path', title: 'Example Page'}]),
        },
      });
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({
        title: 'Example Page',
        host: 'example.com',
      });
    });

    test('falls back to an empty title when the tab has none', async () => {
      setChrome({
        tabs: {query: vi.fn().mockResolvedValue([{url: 'https://example.com/path'}])},
      });
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({
        title: '',
        host: 'example.com',
      });
    });

    test('reports unavailable when the query rejects', async () => {
      setChrome({tabs: {query: vi.fn().mockRejectedValue(new Error('boom'))}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probeCurrentTab()).resolves.toEqual({error: 'unavailable'});
    });
  });

  describe('probePermissions', () => {
    test('returns false when chrome.permissions.contains is missing', async () => {
      setChrome({});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probePermissions(['activeTab'])).resolves.toBe(false);
    });

    test('returns the contains() result', async () => {
      const contains = vi.fn().mockResolvedValue(true);
      setChrome({permissions: {contains}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probePermissions(['activeTab'])).resolves.toBe(true);
      expect(contains).toHaveBeenCalledWith({permissions: ['activeTab']});
    });

    test('filters out names outside the capability-audited manifest set', async () => {
      const contains = vi.fn().mockResolvedValue(true);
      setChrome({permissions: {contains}});
      const adapter = new ChromeReadinessAdapter();
      await adapter.probePermissions(['activeTab', 'not-a-real-permission']);
      expect(contains).toHaveBeenCalledWith({permissions: ['activeTab']});
    });

    test('returns false when contains() throws', async () => {
      setChrome({permissions: {contains: vi.fn().mockRejectedValue(new Error('boom'))}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.probePermissions(['activeTab'])).resolves.toBe(false);
    });
  });

  describe('requestPermissions', () => {
    test('returns false when chrome.permissions.request is missing', async () => {
      setChrome({});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.requestPermissions(['activeTab'])).resolves.toBe(false);
    });

    test('returns the request() result', async () => {
      const request = vi.fn().mockResolvedValue(true);
      setChrome({permissions: {request}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.requestPermissions(['activeTab'])).resolves.toBe(true);
      expect(request).toHaveBeenCalledWith({permissions: ['activeTab']});
    });

    test('returns false when request() throws', async () => {
      setChrome({permissions: {request: vi.fn().mockRejectedValue(new Error('boom'))}});
      const adapter = new ChromeReadinessAdapter();
      await expect(adapter.requestPermissions(['activeTab'])).resolves.toBe(false);
    });
  });

  describe('subscribeToChanges', () => {
    test('registers and unregisters listeners on every available event', () => {
      const onAdded = {addListener: vi.fn(), removeListener: vi.fn()};
      const onRemoved = {addListener: vi.fn(), removeListener: vi.fn()};
      const onActivated = {addListener: vi.fn(), removeListener: vi.fn()};
      const onUpdated = {addListener: vi.fn(), removeListener: vi.fn()};
      setChrome({
        permissions: {onAdded, onRemoved},
        tabs: {onActivated, onUpdated},
      });

      const adapter = new ChromeReadinessAdapter();
      const callback = vi.fn();
      const unsubscribe = adapter.subscribeToChanges(callback);

      expect(onAdded.addListener).toHaveBeenCalledOnce();
      expect(onRemoved.addListener).toHaveBeenCalledOnce();
      expect(onActivated.addListener).toHaveBeenCalledOnce();
      expect(onUpdated.addListener).toHaveBeenCalledOnce();

      const registeredListener = onAdded.addListener.mock.calls[0]?.[0] as () => void;
      registeredListener();
      expect(callback).toHaveBeenCalledOnce();

      unsubscribe();
      expect(onAdded.removeListener).toHaveBeenCalledOnce();
      expect(onRemoved.removeListener).toHaveBeenCalledOnce();
      expect(onActivated.removeListener).toHaveBeenCalledOnce();
      expect(onUpdated.removeListener).toHaveBeenCalledOnce();
    });

    test('does nothing when no chrome event APIs are available', () => {
      setChrome({});
      const adapter = new ChromeReadinessAdapter();
      const unsubscribe = adapter.subscribeToChanges(vi.fn());
      expect(() => unsubscribe()).not.toThrow();
    });
  });
});
