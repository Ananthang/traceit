import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { injectMainWorldConsole, detachMainWorldConsole } from '../../../../../src/infrastructure/chrome/adapters/console_main_world';

describe('console_main_world', () => {
  let originalConsoleLog: any;
  let postMessageSpy: any;

  beforeEach(() => {
    // Reset injected flag
    (window as any)['__TRACET_CONSOLE_INJECTED__'] = false;
    
    originalConsoleLog = vi.fn();
    console.log = originalConsoleLog;
    
    postMessageSpy = vi.spyOn(window, 'postMessage');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('injects and captures console.log', () => {
    injectMainWorldConsole('session-123', 'nonce-abc');
    
    console.log('hello', { x: 1 });
    
    // Original still called
    expect(originalConsoleLog).toHaveBeenCalledWith('hello', { x: 1 });
    
    // PostMessage called
    expect(postMessageSpy).toHaveBeenCalled();
    const payload = postMessageSpy.mock.calls[0][0];
    
    expect(payload.type).toBe('TRACET_CONSOLE_EVENT');
    expect(payload.sessionId).toBe('session-123');
    expect(payload.nonce).toBe('nonce-abc');
    expect(payload.data.level).toBe('log');
    expect(payload.data.args).toEqual([
      { type: 'string', value: 'hello' },
      { type: 'object', value: { x: 1 } }
    ]);
  });

  test('does not capture Tracet internal logs', () => {
    injectMainWorldConsole('session-123', 'nonce-abc');
    
    console.log('[Tracet] Internal diagnostic message');
    
    expect(originalConsoleLog).toHaveBeenCalledWith('[Tracet] Internal diagnostic message');
    expect(postMessageSpy).not.toHaveBeenCalled();
  });

  test('detaches properly', () => {
    injectMainWorldConsole('session-123', 'nonce-abc');
    detachMainWorldConsole();
    
    expect(console.log).toBe(originalConsoleLog);
    expect((window as any)['__TRACET_CONSOLE_INJECTED__']).toBeFalsy();
  });

  test('is idempotent on multiple injections', () => {
    injectMainWorldConsole('session-123', 'nonce-abc');
    injectMainWorldConsole('session-123', 'nonce-def');
    
    console.log('test');
    
    // Should only trigger one postMessage since the second injection aborts
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy.mock.calls[0][0].nonce).toBe('nonce-abc');
  });
});
