import { sanitizeUrl, sanitizeHeaders, isBodyCaptureAllowed, MAX_BODY_SIZE } from '../../../policy/network';
import type { SanitizedHeader, BodyStatus } from '../../../domain/evidence/events/network';

const INJECTED_FLAG = '__TRACET_FETCH_INJECTED__';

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

export function injectMainWorldFetch(sessionId: string, nonce: string) {
  if ((window as any)[INJECTED_FLAG]) return;
  (window as any)[INJECTED_FLAG] = true;

  const originalFetch = window.fetch;
  (window as any).__TRACET_ORIGINAL_FETCH__ = originalFetch;

  async function safeReadBody(reqOrRes: Request | Response): Promise<{ status: BodyStatus, data?: string, size: number }> {
    try {
      if (!reqOrRes.body) return { status: 'unavailable', size: 0 };
      
      const text = typeof (reqOrRes as any).text === 'function' ? await reqOrRes.text() : '';
      
      if (text.length > MAX_BODY_SIZE) {
        return { status: 'truncated', data: text.substring(0, MAX_BODY_SIZE), size: text.length };
      }
      return { status: 'available', data: text, size: text.length };
    } catch (e) {
      return { status: 'unavailable', size: 0 };
    }
  }

  window.fetch = async function(...args: any[]): Promise<Response> {
    const startTime = Date.now();
    const startMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;
    let method = 'GET';
    let url = '';
    let reqHeaders: Record<string, string> | Headers | string[][] = {};
    let reqBodyCaptured: { status: BodyStatus, data?: string, size: number } = { status: 'unavailable', size: 0 };
    let sanitizedReqHeaders: SanitizedHeader[] = [];

    try {
      const input = args[0];
      const init = args[1] as RequestInit | undefined;
      
      if (typeof input === 'string' || input instanceof URL) {
        url = input.toString();
        if (init) {
          method = init.method || 'GET';
          reqHeaders = init.headers || {};
          
          sanitizedReqHeaders = sanitizeHeaders(reqHeaders);
          if (isEligibleForBodyCapture(url, sanitizedReqHeaders) && init.body && typeof init.body === 'string') {
            if (init.body.length > MAX_BODY_SIZE) {
              reqBodyCaptured = { status: 'truncated', data: init.body.substring(0, MAX_BODY_SIZE), size: init.body.length };
            } else {
              reqBodyCaptured = { status: 'available', data: init.body, size: init.body.length };
            }
          } else if (init.body) {
             reqBodyCaptured = { status: 'excluded', size: 0 };
          }
        } else {
          sanitizedReqHeaders = sanitizeHeaders(reqHeaders);
        }
      } else if (input instanceof Request) {
        url = input.url;
        method = input.method;
        reqHeaders = input.headers;
        
        sanitizedReqHeaders = sanitizeHeaders(reqHeaders);
        if (isEligibleForBodyCapture(url, sanitizedReqHeaders)) {
           const clone = typeof input.clone === 'function' ? input.clone() : input;
           reqBodyCaptured = await safeReadBody(clone);
        } else if (input.body) {
           reqBodyCaptured = { status: 'excluded', size: 0 };
        }
      }
    } catch(e) {
      // Ignore capture errors before fetch
    }

    let response: Response;
    let outcome: 'success' | 'error' | 'abort' | 'timeout' = 'success';
    let resHeaders: Record<string, string> | Headers | string[][] = {};
    let status: number | undefined;

    const emitEvent = (resBody: { status: BodyStatus, data?: string, size: number }) => {
      try {
        const endMonotonic = typeof performance !== 'undefined' ? performance.now() : 0;
        const endTime = Date.now();
        const payload = {
          type: 'TRACET_NETWORK_EVENT',
          nonce,
          sessionId,
          sequence: sequence++,
          data: {
            api: 'fetch',
            method,
            url: sanitizeUrl(url),
            status,
            outcome,
            requestHeaders: sanitizedReqHeaders,
            responseHeaders: sanitizeHeaders(resHeaders),
            requestBody: reqBodyCaptured,
            responseBody: resBody,
            startTime,
            endTime,
            startMonotonic,
            endMonotonic
          }
        };
        window.postMessage(payload, '*');
      } catch (e) {
        // Silently fail
      }
    };

    try {
      // Call original preserving identity and microtasks
      response = await originalFetch.apply(this, args as [RequestInfo | URL, RequestInit?]);
      status = response.status;
      resHeaders = response.headers;
      
      const sanitizedResHeaders = sanitizeHeaders(resHeaders);
      if (isEligibleForBodyCapture(url, sanitizedResHeaders) && response.body) {
        // Asynchronously read body off clone without blocking returned response (AC-1.10.4)
        const clone = typeof response.clone === 'function' ? response.clone() : response;
        safeReadBody(clone)
          .then(resBodyCaptured => emitEvent(resBodyCaptured))
          .catch(() => emitEvent({ status: 'unavailable', size: 0 }));
      } else {
        const resBodyCaptured: { status: BodyStatus, data?: string, size: number } = response.body
          ? { status: 'excluded', size: 0 }
          : { status: 'unavailable', size: 0 };
        emitEvent(resBodyCaptured);
      }
      
      return response;
    } catch (e: any) {
      if (e.name === 'AbortError') {
        outcome = 'abort';
      } else {
        outcome = 'error';
      }
      emitEvent({ status: 'unavailable', size: 0 });
      throw e;
    }
  };
}

export function detachMainWorldFetch() {
  if (!(window as any)[INJECTED_FLAG]) return;
  
  if ((window as any).__TRACET_ORIGINAL_FETCH__) {
    window.fetch = (window as any).__TRACET_ORIGINAL_FETCH__;
    delete (window as any).__TRACET_ORIGINAL_FETCH__;
  }
  
  delete (window as any)[INJECTED_FLAG];
}

