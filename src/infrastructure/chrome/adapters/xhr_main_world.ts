import { sanitizeUrl, sanitizeHeaders, isBodyCaptureAllowed, MAX_BODY_SIZE } from '../../../policy/network';
import type { SanitizedHeader, BodyStatus } from '../../../domain/evidence/events/network';

const INJECTED_FLAG = '__TRACET_XHR_INJECTED__';
const XHR_DATA_SYMBOL = Symbol('__tracet_xhr_data__');

let sequence = 0;

function isSameOrigin(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr, window.location.href);
    if (!window.location.origin || window.location.origin === 'null' || window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')) {
      return true; // Allow in local / test environments
    }
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

function isAuthEndpoint(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr, window.location.href);
    const path = parsed.pathname.toLowerCase();
    const authKeywords = ['/login', '/signin', '/sign-in', '/auth', '/oauth', '/token', '/session', '/logout', '/password'];
    return authKeywords.some(keyword => path === keyword || path.endsWith(keyword) || path.includes(keyword + '/'));
  } catch {
    return false;
  }
}

function isEligibleForBodyCapture(urlStr: string, sanitizedHeaders: SanitizedHeader[]): boolean {
  if (!isSameOrigin(urlStr)) return false;
  if (isAuthEndpoint(urlStr)) return false;
  return isBodyCaptureAllowed(sanitizedHeaders);
}

export function injectMainWorldXHR(sessionId: string, nonce: string) {
  if ((window as any)[INJECTED_FLAG]) return;
  (window as any)[INJECTED_FLAG] = true;

  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
  const originalSend = XMLHttpRequest.prototype.send;

  (window as any).__TRACET_XHR_ORIGINALS__ = {
    open: originalOpen,
    setRequestHeader: originalSetRequestHeader,
    send: originalSend
  };

  XMLHttpRequest.prototype.open = function(this: XMLHttpRequest, ...args: any[]) {
    const method = args[0] || 'GET';
    const url = args[1] || '';
    const startTime = Date.now();
    const startMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;

    (this as any)[XHR_DATA_SYMBOL] = {
      method: method.toString(),
      url: url.toString(),
      startTime,
      startMonotonic,
      requestHeaders: [] as Array<[string, string]>,
      reqBodyCaptured: { status: 'unavailable', size: 0 } as { status: BodyStatus; data?: string; size: number },
      aborted: false,
      timedOut: false,
      errored: false,
    };

    return originalOpen.apply(this, args as any);
  };

  XMLHttpRequest.prototype.setRequestHeader = function(this: XMLHttpRequest, name: string, value: string) {
    const data = (this as any)[XHR_DATA_SYMBOL];
    if (data) {
      data.requestHeaders.push([name, value]);
    }
    return originalSetRequestHeader.call(this, name, value);
  };

  XMLHttpRequest.prototype.send = function(this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
    const data = (this as any)[XHR_DATA_SYMBOL];
    
    if (data) {
      this.addEventListener('abort', () => { data.aborted = true; });
      this.addEventListener('timeout', () => { data.timedOut = true; });
      this.addEventListener('error', () => { data.errored = true; });

      const sanitizedReqHeaders = sanitizeHeaders(data.requestHeaders);
      if (isEligibleForBodyCapture(data.url, sanitizedReqHeaders) && typeof body === 'string') {
        if (body.length > MAX_BODY_SIZE) {
          data.reqBodyCaptured = { status: 'truncated', data: body.substring(0, MAX_BODY_SIZE), size: body.length };
        } else {
          data.reqBodyCaptured = { status: 'available', data: body, size: body.length };
        }
      } else if (body) {
        data.reqBodyCaptured = { status: 'excluded', size: 0 };
      }

      this.addEventListener('loadend', () => {
        try {
          let resBodyCaptured = { status: 'unavailable', size: 0 } as { status: BodyStatus; data?: string; size: number };
          
          let rawResHeaders = '';
          try {
            rawResHeaders = this.getAllResponseHeaders();
          } catch {}
          
          const resHeadersList: Array<[string, string]> = [];
          if (rawResHeaders) {
            rawResHeaders.trim().split(/[\r\n]+/).forEach((line) => {
              const colonIdx = line.indexOf(': ');
              if (colonIdx > 0) {
                const header = line.substring(0, colonIdx).trim();
                const value = line.substring(colonIdx + 2).trim();
                resHeadersList.push([header, value]);
              }
            });
          }

          const sanitizedResHeaders = sanitizeHeaders(resHeadersList);
          if (isEligibleForBodyCapture(data.url, sanitizedResHeaders)) {
            try {
              if (this.responseType === '' || this.responseType === 'text') {
                const text = this.responseText;
                if (text && text.length > MAX_BODY_SIZE) {
                  resBodyCaptured = { status: 'truncated', data: text.substring(0, MAX_BODY_SIZE), size: text.length };
                } else if (text) {
                  resBodyCaptured = { status: 'available', data: text, size: text.length };
                }
              } else {
                resBodyCaptured = { status: 'unavailable', size: 0 };
              }
            } catch {
              resBodyCaptured = { status: 'unavailable', size: 0 };
            }
          } else if (this.response) {
            resBodyCaptured = { status: 'excluded', size: 0 };
          }

          let outcome: 'success' | 'error' | 'abort' | 'timeout';
          if (data.aborted) {
            outcome = 'abort';
          } else if (data.timedOut) {
            outcome = 'timeout';
          } else if (data.errored || this.status === 0) {
            outcome = 'error';
          } else {
            outcome = 'success';
          }

          const endMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;
          const endTime = Date.now();

          const payload = {
            type: 'TRACET_NETWORK_EVENT',
            nonce,
            sessionId,
            sequence: sequence++,
            data: {
              api: 'xhr',
              method: data.method,
              url: sanitizeUrl(data.url),
              status: this.status,
              outcome,
              requestHeaders: sanitizedReqHeaders,
              responseHeaders: sanitizedResHeaders,
              requestBody: data.reqBodyCaptured,
              responseBody: resBodyCaptured,
              startTime: data.startTime,
              endTime,
              startMonotonic: data.startMonotonic,
              endMonotonic
            }
          };
          window.postMessage(payload, '*');
        } catch {
          // Silent
        }
      });
    }

    return originalSend.call(this, body);
  };
}

export function detachMainWorldXHR() {
  if (!(window as any)[INJECTED_FLAG]) return;
  
  const orig = (window as any).__TRACET_XHR_ORIGINALS__;
  if (orig) {
    XMLHttpRequest.prototype.open = orig.open;
    XMLHttpRequest.prototype.setRequestHeader = orig.setRequestHeader;
    XMLHttpRequest.prototype.send = orig.send;
    delete (window as any).__TRACET_XHR_ORIGINALS__;
  }
  
  delete (window as any)[INJECTED_FLAG];
}

