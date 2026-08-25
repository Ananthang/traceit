import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { initializeContentScriptBridge } from '../../../../../src/infrastructure/chrome/adapters/content_script_bridge';

describe('content_script_bridge', () => {
  let addEventListenerSpy: any;
  let sendMessageSpy: any;

  beforeEach(() => {
    addEventListenerSpy = vi.spyOn(window, 'addEventListener');
    sendMessageSpy = vi.fn();
    (global as any).chrome = {
      runtime: {
        sendMessage: sendMessageSpy
      }
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('listens for valid messages and forwards them', () => {
    initializeContentScriptBridge('sess-1', 'nonce-1');

    // Get the registered listener
    const listener = addEventListenerSpy.mock.calls.find((call: any) => call[0] === 'message')[1];
    
    listener({
      origin: window.origin,
      data: {
        type: 'TRACET_CONSOLE_EVENT',
        nonce: 'nonce-1',
        sessionId: 'sess-1',
        data: { level: 'log' }
      }
    } as MessageEvent);

    expect(sendMessageSpy).toHaveBeenCalledWith({
      type: 'RECORD_CONSOLE_EVENT',
      sessionId: 'sess-1',
      data: { level: 'log' },
      producerId: 'console-main-world'
    });
  });

  test('ignores messages with invalid origin', () => {
    initializeContentScriptBridge('sess-1', 'nonce-1');
    const listener = addEventListenerSpy.mock.calls.find((call: any) => call[0] === 'message')[1];
    
    listener({
      origin: 'https://evil.com',
      data: {
        type: 'TRACET_CONSOLE_EVENT',
        nonce: 'nonce-1',
        sessionId: 'sess-1'
      }
    } as MessageEvent);

    expect(sendMessageSpy).not.toHaveBeenCalled();
  });

  test('ignores messages with mismatched nonce or session', () => {
    initializeContentScriptBridge('sess-1', 'nonce-1');
    const listener = addEventListenerSpy.mock.calls.find((call: any) => call[0] === 'message')[1];
    
    listener({
      origin: window.origin,
      data: {
        type: 'TRACET_CONSOLE_EVENT',
        nonce: 'wrong-nonce',
        sessionId: 'sess-1'
      }
    } as MessageEvent);

    expect(sendMessageSpy).not.toHaveBeenCalled();
  });
});
