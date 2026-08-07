import {describe, expect, test} from 'vitest';

import {
  EVIDENCE_AUTHORITY,
  FORBIDDEN_EVIDENCE_KEYS,
  NOTICE_ACK_PREFIX,
  PREFERENCE_KEYS,
  acknowledgeNotice,
  assertNotEvidenceKey,
  assertPreferenceKey,
  clearPreferencesAndNotices,
  getPreference,
  isNoticeAcknowledged,
  readAcknowledgedNotices,
  setPreference,
  type ChromeStorageArea,
} from '../../src/infrastructure/persistence/chrome_storage/preferences_notices';

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string');
}

function mapStorageArea(): ChromeStorageArea & {store: Map<string, unknown>} {
  const store = new Map<string, unknown>();

  function readKeys(
    keys:
      string | readonly string[] | Record<string, unknown> | null | undefined,
  ): Record<string, unknown> {
    if (keys === null || keys === undefined) {
      return Object.fromEntries(store);
    }
    if (typeof keys === 'string') {
      return store.has(keys) ? {[keys]: store.get(keys)} : {};
    }
    if (isStringArray(keys)) {
      const out: Record<string, unknown> = {};
      for (const key of keys) {
        if (store.has(key)) out[key] = store.get(key);
      }
      return out;
    }
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(keys)) {
      if (store.has(key)) out[key] = store.get(key);
    }
    return out;
  }

  return {
    store,
    get: (keys) => Promise.resolve(readKeys(keys)),
    set: (items) => {
      for (const [key, value] of Object.entries(items)) {
        store.set(key, value);
      }
      return Promise.resolve();
    },
    remove: (keys) => {
      const list = isStringArray(keys) ? keys : [keys];
      for (const key of list) {
        store.delete(key);
      }
      return Promise.resolve();
    },
    clear: () => {
      store.clear();
      return Promise.resolve();
    },
  };
}

describe('AD-11 chrome.storage.local preferences/notices adapter seam (AC 7)', () => {
  test('AD-3 IndexedDB remains the sole evidence authority', () => {
    expect(EVIDENCE_AUTHORITY).toBe('indexeddb');
  });

  test('AC-7 set/get persists an allow-listed preference', async () => {
    const area = mapStorageArea();
    await setPreference(area, 'preferences.ui.theme', 'dark');
    expect(await getPreference(area, 'preferences.ui.theme')).toBe('dark');
    expect(area.store.get('preferences.ui.theme')).toBe('dark');
  });

  test('AC-7 assertPreferenceKey rejects an unlisted preference key', () => {
    expect(() => assertPreferenceKey('preferences.evil.unknown')).toThrowError(
      /PREFERENCE_KEY_UNKNOWN:preferences\.evil\.unknown/u,
    );
    expect(PREFERENCE_KEYS.length).toBeGreaterThan(0);
    expect(assertPreferenceKey('preferences.ui.theme')).toBe(
      'preferences.ui.theme',
    );
  });

  test('AC-7 acknowledgeNotice records and reads an install-scoped ack', async () => {
    const area = mapStorageArea();
    expect(await isNoticeAcknowledged(area, 'privacy.v1')).toBe(false);
    await acknowledgeNotice(area, 'privacy.v1');
    expect(await isNoticeAcknowledged(area, 'privacy.v1')).toBe(true);
    expect(area.store.has(`${NOTICE_ACK_PREFIX}privacy.v1`)).toBe(true);
    expect(await readAcknowledgedNotices(area)).toEqual(['privacy.v1']);
  });

  test('AC-7 acknowledgeNotice rejects an invalid notice id', async () => {
    const area = mapStorageArea();
    await expect(acknowledgeNotice(area, 'has spaces')).rejects.toThrowError(
      /NOTICE_ID_INVALID:has spaces/u,
    );
    await expect(isNoticeAcknowledged(area, 'has spaces')).rejects.toThrowError(
      /NOTICE_ID_INVALID:has spaces/u,
    );
  });

  test('AC-7 notice enumeration ignores unrelated and false values', async () => {
    const area = mapStorageArea();
    await area.set({
      unrelated: true,
      [`${NOTICE_ACK_PREFIX}not-acknowledged`]: false,
      [`${NOTICE_ACK_PREFIX}acknowledged`]: true,
    });
    expect(await readAcknowledgedNotices(area)).toEqual(['acknowledged']);
  });

  test('AC-7 clearPreferencesAndNotices removes only its own keys', async () => {
    const area = mapStorageArea();
    await area.set({
      'preferences.ui.theme': 'dark',
      [`${NOTICE_ACK_PREFIX}privacy.v1`]: true,
      'unrelated.extension.key': 'keep-me',
    });
    await clearPreferencesAndNotices(area);
    expect(area.store.has('preferences.ui.theme')).toBe(false);
    expect(area.store.has(`${NOTICE_ACK_PREFIX}privacy.v1`)).toBe(false);
    expect(area.store.get('unrelated.extension.key')).toBe('keep-me');
  });

  test('AC-7 clearPreferencesAndNotices is a no-op when it owns no keys', async () => {
    const area = mapStorageArea();
    await area.set({'unrelated.extension.key': 'keep-me'});
    await clearPreferencesAndNotices(area);
    expect(area.store.get('unrelated.extension.key')).toBe('keep-me');
  });

  test('AC-7 a nullish area.get(null) result is treated as empty', async () => {
    const nullishArea: ChromeStorageArea = {
      get: () =>
        Promise.resolve(undefined as unknown as Record<string, unknown>),
      set: () => Promise.resolve(),
      remove: () => Promise.resolve(),
      clear: () => Promise.resolve(),
    };
    expect(await readAcknowledgedNotices(nullishArea)).toEqual([]);
    await expect(
      clearPreferencesAndNotices(nullishArea),
    ).resolves.toBeUndefined();
  });
});

describe('AD-11 chrome.storage.local never carries evidence/schema/lifecycle (AC 7)', () => {
  test('AC-7 every forbidden evidence key is rejected', () => {
    for (const key of FORBIDDEN_EVIDENCE_KEYS) {
      expect(() => assertNotEvidenceKey(key)).toThrowError(
        new RegExp(`EVIDENCE_REJECTED_IN_CHROME_STORAGE:${key}`, 'u'),
      );
    }
  });

  test('AC-7 schema.* and migrations.* keys are rejected as evidence', () => {
    expect(() => assertNotEvidenceKey('schema.version')).toThrowError(
      /EVIDENCE_REJECTED_IN_CHROME_STORAGE:schema\.version/u,
    );
    expect(() => assertNotEvidenceKey('migrations.applied')).toThrowError(
      /EVIDENCE_REJECTED_IN_CHROME_STORAGE:migrations\.applied/u,
    );
  });

  test('AC-7 an allow-listed preference key is not an evidence key', () => {
    for (const key of PREFERENCE_KEYS) {
      expect(() => assertNotEvidenceKey(key)).not.toThrow();
    }
  });
});
