import type { SanitizedHeader } from '../domain/evidence/events/network';

const FORBIDDEN_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'proxy-authorization',
  'x-api-key',
  'x-csrf-token',
  'x-xsrf-token',
  'sec-ch-ua',
  'sec-ch-ua-mobile',
  'sec-ch-ua-platform'
]);

const ALLOWED_CONTENT_TYPES = [
  'application/json',
  'application/graphql',
  'application/x-www-form-urlencoded',
  'text/plain',
  'text/html',
  'text/xml'
];

export const MAX_BODY_SIZE = 256 * 1024; // 256 KiB
export const MAX_SESSION_BODY_SIZE = 10 * 1024 * 1024; // 10 MiB

const SENSITIVE_QUERY_PATTERNS = [
  'token',
  'secret',
  'password',
  'passwd',
  'pwd',
  'jwt',
  'api_key',
  'apikey',
  'credential',
  'code',
  'access',
];

const SENSITIVE_EXACT_KEYS = new Set([
  'auth',
  'authorization',
  'sig',
  'signature',
  'key',
  'api-key',
  'apikey',
]);

const ALLOWED_QUERY_EXCEPTIONS = new Set([
  'author',
  'authority',
  'authenticate_type',
]);

export function isSensitiveQueryParam(key: string): boolean {
  const lower = key.toLowerCase();
  if (ALLOWED_QUERY_EXCEPTIONS.has(lower)) return false;
  if (SENSITIVE_EXACT_KEYS.has(lower)) return true;
  return SENSITIVE_QUERY_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function isSameOrigin(url: string, baseUrl?: string): boolean {
  try {
    const base = baseUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : 'http://localhost');
    const parsedUrl = new URL(url, base);
    const parsedBase = new URL(base);
    return parsedUrl.origin === parsedBase.origin;
  } catch {
    return false;
  }
}

const AUTH_ENDPOINT_PATTERNS = [
  /\/auth(\/|$)/i,
  /\/oauth(\/|$)/i,
  /\/login(\/|$)/i,
  /\/logout(\/|$)/i,
  /\/signin(\/|$)/i,
  /\/signup(\/|$)/i,
  /\/token(\/|$)/i,
  /\/sso(\/|$)/i,
  /\/saml(\/|$)/i,
  /\/session(\/|$)/i,
  /\/authenticate(\/|$)/i,
];

export function isAuthEndpoint(url: string, baseUrl?: string): boolean {
  try {
    const base = baseUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : 'http://localhost');
    const parsedUrl = new URL(url, base);
    const pathname = parsedUrl.pathname.toLowerCase();
    return AUTH_ENDPOINT_PATTERNS.some((pattern) => pattern.test(pathname));
  } catch {
    return false;
  }
}

export function getOriginClassification(
  url: string,
  baseUrl?: string
): 'same-origin' | 'cross-origin' {
  return isSameOrigin(url, baseUrl) ? 'same-origin' : 'cross-origin';
}

export function sanitizeUrlWithClassification(
  rawUrl: string,
  baseUrl?: string
): { sanitizedUrl: string; originClassification: 'same-origin' | 'cross-origin' } {
  const sanitizedUrl = sanitizeUrl(rawUrl, baseUrl);
  const originClassification = getOriginClassification(rawUrl, baseUrl);
  return { sanitizedUrl, originClassification };
}

export function sanitizeUrl(rawUrl: string, baseUrl?: string): string {
  try {
    const base = baseUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : 'http://localhost');
    const url = new URL(rawUrl, base);
    
    // Strip credentials from URL
    url.username = '';
    url.password = '';

    // Mask sensitive query params
    const params = new URLSearchParams(url.search);
    let modified = false;
    for (const [key] of Array.from(params.entries())) {
      if (isSensitiveQueryParam(key)) {
        params.set(key, '[REDACTED]');
        modified = true;
      }
    }
    if (modified) {
      url.search = params.toString();
    }
    
    return url.toString();
  } catch {
    // If it's an invalid URL, just return it as a string but truncate if it's very long
    return rawUrl.substring(0, 2000);
  }
}

export function sanitizeHeaders(headers: Headers | Record<string, string> | string[][]): SanitizedHeader[] {
  const sanitized: SanitizedHeader[] = [];
  
  const processHeader = (name: string, value: string) => {
    const lowerName = name.toLowerCase();
    if (FORBIDDEN_HEADERS.has(lowerName) || lowerName.includes('auth') || lowerName.includes('token')) {
      sanitized.push({ name, value: '[REDACTED]', redacted: true });
    } else {
      sanitized.push({ name, value });
    }
  };

  if (headers instanceof Headers) {
    headers.forEach((value, name) => processHeader(name, value));
  } else if (Array.isArray(headers)) {
    headers.forEach(([name, value]) => processHeader(name!, value!));
  } else {
    for (const [name, value] of Object.entries(headers)) {
      processHeader(name, value);
    }
  }

  return sanitized;
}

export interface BodyCaptureContext {
  url?: string;
  isConsented?: boolean;
  baseUrl?: string;
}

export function isBodyCaptureAllowed(
  headers: SanitizedHeader[],
  contextOrUrl?: string | BodyCaptureContext,
  isConsented?: boolean,
  baseUrl?: string
): boolean {
  let url: string | undefined;
  let consented: boolean = true;
  let base: string | undefined = baseUrl;

  if (typeof contextOrUrl === 'string') {
    url = contextOrUrl;
    if (isConsented !== undefined) consented = isConsented;
  } else if (contextOrUrl && typeof contextOrUrl === 'object') {
    url = contextOrUrl.url;
    if (contextOrUrl.isConsented !== undefined) consented = contextOrUrl.isConsented;
    if (contextOrUrl.baseUrl !== undefined) base = contextOrUrl.baseUrl;
  }

  if (url !== undefined) {
    if (!consented) return false;
    if (!isSameOrigin(url, base)) return false;
    if (isAuthEndpoint(url, base)) return false;
  }

  const contentTypeHeader = headers.find((h) => h.name.toLowerCase() === 'content-type');
  if (!contentTypeHeader) return false;
  
  const contentType = contentTypeHeader.value.toLowerCase().split(';')[0]!.trim();
  return ALLOWED_CONTENT_TYPES.includes(contentType);
}
