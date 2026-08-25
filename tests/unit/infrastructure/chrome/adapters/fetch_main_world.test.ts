import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { injectMainWorldFetch, detachMainWorldFetch } from '../../../../../src/infrastructure/chrome/adapters/fetch_main_world';

describe('fetch_main_world', () => {
  let originalFetch: any;
  let postMessageSpy: any;

  beforeEach(() => {
    (window as any)['__TRACET_FETCH_INJECTED__'] = false;
    
    originalFetch = vi.fn(async () => {
      return {
        status: 200,
        headers: new Headers({ 'Content-Type': 'application/json' }),
        body: 'response-stream-dummy',
        clone: () => ({ body: 'response-stream-dummy', text: async () => '{"status":"ok"}' })
      };
    });
    window.fetch = originalFetch;
    
    postMessageSpy = vi.spyOn(window, 'postMessage');
  });

  afterEach(() => {
    detachMainWorldFetch();
    vi.restoreAllMocks();
  });

  test('intercepts fetch successfully', async () => {
    injectMainWorldFetch('sess-1', 'nonce-1');
    
    await window.fetch('https://api.example.com/data?token=secret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer 123' },
      body: '{"req":"data"}'
    });

    expect(originalFetch).toHaveBeenCalled();

    // The network event (including the asynchronously-read response body) is
    // emitted off a clone after the fetch resolves (AC-1.10.4), so wait for the
    // postMessage to land before asserting on its payload.
    await vi.waitFor(() => expect(postMessageSpy).toHaveBeenCalled());

    const payload = postMessageSpy.mock.calls[0][0];
    expect(payload.type).toBe('TRACET_NETWORK_EVENT');
    expect(payload.data.api).toBe('fetch');
    expect(payload.data.url).toBe('https://api.example.com/data?token=%5BREDACTED%5D');
    expect(payload.data.requestHeaders).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Authorization', value: '[REDACTED]', redacted: true }
    ]);
    expect(payload.data.requestBody).toEqual({ status: 'available', data: '{"req":"data"}', size: 14 });
    expect(payload.data.responseBody).toEqual({ status: 'available', data: '{"status":"ok"}', size: 15 });
  });
});
