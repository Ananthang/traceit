import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { injectMainWorldXHR, detachMainWorldXHR } from '../../../../../src/infrastructure/chrome/adapters/xhr_main_world';

describe('xhr_main_world', () => {
  let postMessageSpy: any;

  beforeEach(() => {
    (window as any)['__TRACET_XHR_INJECTED__'] = false;
    postMessageSpy = vi.spyOn(window, 'postMessage');
  });

  afterEach(() => {
    detachMainWorldXHR();
    vi.restoreAllMocks();
  });

  test('intercepts XHR successfully', () => {
    injectMainWorldXHR('sess-1', 'nonce-1');
    
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://api.example.com/data?token=secret');
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('Authorization', 'Bearer 123');
    xhr.send('{"req":"data"}');
    
    // Simulate successful response by firing loadend
    Object.defineProperty(xhr, 'status', { value: 200 });
    Object.defineProperty(xhr, 'responseType', { value: '' });
    Object.defineProperty(xhr, 'responseText', { value: '{"status":"ok"}' });
    xhr.getAllResponseHeaders = () => "content-type: application/json\r\n";
    
    xhr.dispatchEvent(new Event('loadend'));
    
    expect(postMessageSpy).toHaveBeenCalled();
    const payload = postMessageSpy.mock.calls[0][0];
    
    expect(payload.type).toBe('TRACET_NETWORK_EVENT');
    expect(payload.data.api).toBe('xhr');
    expect(payload.data.url).toBe('https://api.example.com/data?token=%5BREDACTED%5D');
    expect(payload.data.requestHeaders).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Authorization', value: '[REDACTED]', redacted: true }
    ]);
    expect(payload.data.requestBody).toEqual({ status: 'available', data: '{"req":"data"}', size: 14 });
    
    expect(payload.data.responseBody).toEqual({ status: 'available', data: '{"status":"ok"}', size: 15 });
  });
});
