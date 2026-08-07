/**
 * Story 1.2 — `chrome.storage.local` adapter seam for non-evidence preferences
 * and install-scoped notice acknowledgements ONLY.
 *
 * IndexedDB is the sole durable evidence authority (schema.ts `EVIDENCE_AUTHORITY`).
 * This adapter must never carry evidence records, schema authority, migrations,
 * or lifecycle truth. It deliberately models a tiny allow-listed preference and
 * notice-acknowledgement surface and rejects everything else, so a future
 * contributor cannot accidentally route durable evidence into Chrome storage.
 */

import {
  EVIDENCE_AUTHORITY,
  FORBIDDEN_SPECULATIVE_STORES,
} from '../evidence_authority';

export {EVIDENCE_AUTHORITY};

/** Allow-listed preference keys. Anything else is rejected. */
export const PREFERENCE_KEYS = [
  'preferences.capture.streams',
  'preferences.ui.theme',
  'preferences.hud.compact',
] as const;

export type PreferenceKey = (typeof PREFERENCE_KEYS)[number];

const PREFERENCE_KEY_SET: ReadonlySet<string> = new Set<string>(
  PREFERENCE_KEYS,
);

/** Notice identifiers are install-scoped; acks are keyed under this prefix. */
export const NOTICE_ACK_PREFIX = 'notice.acknowledged.';

const NOTICE_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/u;

/**
 * Keys that must never live in Chrome storage because they are evidence.
 * The reserved feature-store names are the single list owned by
 * `evidence_authority.ts` (the IndexedDB registry asserts the same list); this
 * adapter adds only its own lifecycle-truth keys on top.
 */
export const FORBIDDEN_EVIDENCE_KEYS = [
  ...FORBIDDEN_SPECULATIVE_STORES,
  'migrations',
  'schemaVersion',
  'databaseVersion',
] as const;

const FORBIDDEN_EVIDENCE_KEY_SET: ReadonlySet<string> = new Set<string>(
  FORBIDDEN_EVIDENCE_KEYS,
);

/**
 * The injected `chrome.storage.local` surface. Tests pass a Map-backed stub;
 * production passes the real `chrome.storage.local`. Injecting keeps the
 * adapter deterministic and free of ambient Chrome coupling.
 */
export interface ChromeStorageArea {
  get(
    keys?: string | readonly string[] | Record<string, unknown> | null,
  ): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | readonly string[]): Promise<void>;
  clear(): Promise<void>;
}

/** Assert a raw storage key is not an evidence/schema/lifecycle key. */
export function assertNotEvidenceKey(key: string): void {
  if (FORBIDDEN_EVIDENCE_KEY_SET.has(key)) {
    throw new Error(`EVIDENCE_REJECTED_IN_CHROME_STORAGE:${key}`);
  }
  if (key.startsWith('schema.') || key.startsWith('migrations.')) {
    throw new Error(`EVIDENCE_REJECTED_IN_CHROME_STORAGE:${key}`);
  }
}

function isPreferenceKey(key: string): key is PreferenceKey {
  return PREFERENCE_KEY_SET.has(key);
}

export function assertPreferenceKey(key: string): PreferenceKey {
  if (!isPreferenceKey(key)) {
    throw new Error(`PREFERENCE_KEY_UNKNOWN:${key}`);
  }
  return key;
}

/** Persist a non-evidence preference value. */
export async function setPreference(
  area: ChromeStorageArea,
  key: PreferenceKey,
  value: unknown,
): Promise<void> {
  assertPreferenceKey(key);
  assertNotEvidenceKey(key);
  await area.set({[key]: value});
}

export async function getPreference(
  area: ChromeStorageArea,
  key: PreferenceKey,
): Promise<unknown> {
  assertPreferenceKey(key);
  assertNotEvidenceKey(key);
  const result = await area.get(key);
  return result[key];
}

/** Record an install-scoped notice acknowledgement (boolean true). */
export async function acknowledgeNotice(
  area: ChromeStorageArea,
  noticeId: string,
): Promise<void> {
  if (!NOTICE_ID_PATTERN.test(noticeId)) {
    throw new Error(`NOTICE_ID_INVALID:${noticeId}`);
  }
  const storageKey = `${NOTICE_ACK_PREFIX}${noticeId}`;
  assertNotEvidenceKey(storageKey);
  await area.set({[storageKey]: true});
}

export async function isNoticeAcknowledged(
  area: ChromeStorageArea,
  noticeId: string,
): Promise<boolean> {
  if (!NOTICE_ID_PATTERN.test(noticeId)) {
    throw new Error(`NOTICE_ID_INVALID:${noticeId}`);
  }
  const storageKey = `${NOTICE_ACK_PREFIX}${noticeId}`;
  const result = await area.get(storageKey);
  return result[storageKey] === true;
}

export async function readAcknowledgedNotices(
  area: ChromeStorageArea,
): Promise<readonly string[]> {
  const all = (await area.get(null)) ?? {};
  const ids: string[] = [];
  for (const key of Object.keys(all)) {
    if (key.startsWith(NOTICE_ACK_PREFIX)) {
      if (all[key] === true) {
        ids.push(key.slice(NOTICE_ACK_PREFIX.length));
      }
    }
  }
  return ids;
}

/**
 * Remove only the keys this adapter owns (allow-listed preferences and
 * notice acknowledgements). A bare `area.clear()` would destroy every other
 * key any other part of the extension keeps in the same shared
 * `chrome.storage.local` area, which is not this adapter's to take.
 */
export async function clearPreferencesAndNotices(
  area: ChromeStorageArea,
): Promise<void> {
  const all = (await area.get(null)) ?? {};
  const ownedKeys = Object.keys(all).filter(
    (key) => isPreferenceKey(key) || key.startsWith(NOTICE_ACK_PREFIX),
  );
  if (ownedKeys.length > 0) {
    await area.remove(ownedKeys);
  }
}
