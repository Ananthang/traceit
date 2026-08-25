import { describe, test, expect } from 'vitest';
import { sanitizeUrl, sanitizeHeaders, isBodyCaptureAllowed } from '../../../src/policy/network';

describe('network policy', () => {
  test('sanitizeUrl masks credentials and sensitive query params', () => {
    expect(sanitizeUrl('https://user:pass@api.example.com/data?token=123&query=abc&Api-Key=secret'))
      .toBe('https://api.example.com/data?token=%5BREDACTED%5D&query=abc&Api-Key=%5BREDACTED%5D');
    
    expect(sanitizeUrl('/local/path?session_id=foo')).toBe(new URL('/local/path?session_id=foo', window.location.href).toString());
  });

  test('sanitizeHeaders masks forbidden headers', () => {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer 123',
      'Cookie': 'session=abc',
      'X-Custom-Token': 'secret'
    };
    
    const result = sanitizeHeaders(headers);
    expect(result).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Authorization', value: '[REDACTED]', redacted: true },
      { name: 'Cookie', value: '[REDACTED]', redacted: true },
      { name: 'X-Custom-Token', value: '[REDACTED]', redacted: true }
    ]);
  });

  test('isBodyCaptureAllowed permits specific content types', () => {
    expect(isBodyCaptureAllowed([{ name: 'Content-Type', value: 'application/json; charset=utf-8' }])).toBe(true);
    expect(isBodyCaptureAllowed([{ name: 'content-type', value: 'text/html' }])).toBe(true);
    expect(isBodyCaptureAllowed([{ name: 'Content-Type', value: 'image/png' }])).toBe(false);
    expect(isBodyCaptureAllowed([])).toBe(false);
  });
});
