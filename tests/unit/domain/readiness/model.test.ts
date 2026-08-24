import { describe, expect, it } from 'vitest';
import { sanitizeTarget } from '../../../../src/domain/readiness/model';

describe('Readiness Model', () => {
  describe('sanitizeTarget', () => {
    it('strips full origins to host only when host is sufficient', () => {
      expect(sanitizeTarget('https://example.com/path?query=1')).toBe('example.com');
      expect(sanitizeTarget('http://localhost:3000/')).toBe('localhost:3000');
    });

    it('handles special Chrome URLs', () => {
      expect(sanitizeTarget('chrome://extensions/')).toBe('chrome://extensions');
      expect(sanitizeTarget('chrome-extension://abcdefg/popup.html')).toBe('chrome-extension://abcdefg');
    });

    it('falls back to the protocol for hostless schemes instead of returning blank', () => {
      expect(sanitizeTarget('about:blank')).toBe('about:');
      expect(sanitizeTarget('data:text/plain,hello')).toBe('data:');
    });

    it('handles invalid URLs gracefully', () => {
      expect(sanitizeTarget('not-a-url')).toBe('not-a-url');
    });
  });
});
