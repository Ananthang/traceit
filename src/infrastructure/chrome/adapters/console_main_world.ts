import { ConsoleSerializer } from './console_serializer';

const INJECTED_FLAG = '__TRACET_CONSOLE_INJECTED__';

export const TRACET_INTERNAL_MARKER = Symbol.for('__TRACET_INTERNAL_LOG__');

let currentSessionId: string | null = null;
let sequence = 0;

function isTracetInternalLog(args: any[]): boolean {
  if (args.length === 0) return false;
  // Check string prefix for backwards compatibility / diagnostics
  if (typeof args[0] === 'string' && args[0].startsWith('[Tracet]')) {
    return true;
  }
  // Check symbol marker
  for (const arg of args) {
    if (arg === TRACET_INTERNAL_MARKER) return true;
    if (typeof arg === 'object' && arg !== null && (arg)[TRACET_INTERNAL_MARKER]) {
      return true;
    }
  }
  return false;
}

function extractSourceContext(stack?: string): {
  available: boolean;
  url?: string;
  line?: number;
  column?: number;
  stack?: string;
} {
  if (!stack) return { available: false };
  const lines = stack.split('\n');
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.includes('console_main_world') || line.includes('capture')) continue;
    const match = line.match(/(https?:\/\/[^\s\)]+|file:\/\/[^\s\)]+):(\d+):(\d+)/);
    if (match) {
      return {
        available: true,
        url: match[1]!,
        line: parseInt(match[2]!, 10),
        column: parseInt(match[3]!, 10),
        stack,
      };
    }
  }
  return { available: true, stack };
}

export function injectMainWorldConsole(sessionId: string, nonce: string) {
  if (currentSessionId !== sessionId) {
    currentSessionId = sessionId;
    sequence = 0;
  }

  if ((window as any)[INJECTED_FLAG]) {
    return;
  }
  
  (window as any)[INJECTED_FLAG] = true;

  const originalConsole = {
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
    debug: console.debug
  };
  (window as any).__TRACET_ORIGINAL_CONSOLE__ = originalConsole;

  function capture(level: string, args: any[], context = { available: false }) {
    try {
      if (isTracetInternalLog(args)) {
        return;
      }

      const serializedArgs = ConsoleSerializer.serialize(args);
      
      const payload = {
        type: 'TRACET_CONSOLE_EVENT',
        nonce,
        sessionId,
        sequence: sequence++,
        data: {
          level,
          args: serializedArgs,
          context
        }
      };
      
      // Use standard postMessage to send to content script
      window.postMessage(payload, '*');
    } catch (e) {
      // Never throw and break the page
    }
  }

  console.log = function(...args: any[]) {
    originalConsole.log.apply(console, args);
    capture('log', args);
  };
  console.info = function(...args: any[]) {
    originalConsole.info.apply(console, args);
    capture('info', args);
  };
  console.warn = function(...args: any[]) {
    originalConsole.warn.apply(console, args);
    capture('warn', args);
  };
  console.error = function(...args: any[]) {
    originalConsole.error.apply(console, args);
    
    let context: any = { available: false };
    try {
      const e = new Error();
      if (e.stack) {
        context = extractSourceContext(e.stack);
      }
    } catch {
      // ignore
    }
    
    capture('error', args, context);
  };
  console.debug = function(...args: any[]) {
    originalConsole.debug.apply(console, args);
    capture('debug', args);
  };
}

export function detachMainWorldConsole() {
  if (!(window as any)[INJECTED_FLAG]) {
    return;
  }
  
  if ((window as any).__TRACET_ORIGINAL_CONSOLE__) {
    const orig = (window as any).__TRACET_ORIGINAL_CONSOLE__;
    console.log = orig.log;
    console.info = orig.info;
    console.warn = orig.warn;
    console.error = orig.error;
    console.debug = orig.debug;
    
    delete (window as any).__TRACET_ORIGINAL_CONSOLE__;
  }
  
  delete (window as any)[INJECTED_FLAG];
  currentSessionId = null;
  sequence = 0;
}
