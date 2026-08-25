import { describe, expect, test } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  validateSessionTitle,
  validateSessionContext,
  buildConfigurationSnapshot,
  generateDeterministicTitle
} from '../../../../src/domain/configuration/model';

describe('configuration model', () => {
  test('DEFAULT_PREFERENCES has expected defaults', () => {
    expect(DEFAULT_PREFERENCES.audio).toBe(false);
    expect(DEFAULT_PREFERENCES.networkBodies).toBe(false);
    expect(DEFAULT_PREFERENCES.typedValues).toBe(false);
    expect(DEFAULT_PREFERENCES.video).toBe(true);
  });

  describe('validateSessionTitle', () => {
    const testDate = new Date('2026-08-24T10:00:00Z');

    test('generates deterministic title when empty', () => {
      expect(validateSessionTitle('', testDate)).toBe(generateDeterministicTitle(testDate));
      expect(validateSessionTitle(undefined, testDate)).toBe(generateDeterministicTitle(testDate));
      expect(validateSessionTitle('   ', testDate)).toBe(generateDeterministicTitle(testDate));
    });

    test('rejects control characters', () => {
      expect(() => validateSessionTitle('Test\x00Title', testDate)).toThrow('Title contains invalid control characters');
    });

    test('trims whitespace', () => {
      expect(validateSessionTitle('  My Title  ', testDate)).toBe('My Title');
    });

    test('truncates to 120 grapheme clusters', () => {
      const longTitle = 'a'.repeat(150);
      expect(validateSessionTitle(longTitle, testDate)).toBe('a'.repeat(120));
    });
  });

  describe('validateSessionContext', () => {
    test('returns undefined for empty input', () => {
      expect(validateSessionContext('')).toBeUndefined();
      expect(validateSessionContext(undefined)).toBeUndefined();
      expect(validateSessionContext('   ')).toBeUndefined();
    });

    test('trims whitespace', () => {
      expect(validateSessionContext('  context  ')).toBe('context');
    });

    test('truncates to 500 grapheme clusters', () => {
      const longContext = 'a'.repeat(600);
      expect(validateSessionContext(longContext)).toBe('a'.repeat(500));
    });
  });

  describe('buildConfigurationSnapshot', () => {
    const testDate = new Date('2026-08-24T10:00:00Z');

    test('builds configuration with proper dependencies enabled', () => {
      const prefs = {
        ...DEFAULT_PREFERENCES,
        networkMetadata: true,
        networkBodies: true,
        typedValues: true
      };
      const snapshot = buildConfigurationSnapshot(prefs, testDate);
      expect(snapshot.networkBodies.enabled).toBe(true);
      expect(snapshot.networkBodies.nestedTypedValuesAllowed).toBe(true);
      expect(snapshot.networkBodies.disabledReason).toBeUndefined();
    });

    test('disables network bodies when metadata is disabled', () => {
      const prefs = {
        ...DEFAULT_PREFERENCES,
        networkMetadata: false,
        networkBodies: true,
        typedValues: true
      };
      const snapshot = buildConfigurationSnapshot(prefs, testDate);
      expect(snapshot.networkBodies.enabled).toBe(false);
      expect(snapshot.networkBodies.nestedTypedValuesAllowed).toBe(false);
      expect(snapshot.networkBodies.disabledReason).toBe('Requires Network Metadata');
    });
  });
});
