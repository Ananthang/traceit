/**
 * Story 1.2 — the single source of truth for which storage adapter owns
 * durable evidence, and which future feature store names are reserved.
 * `chrome_storage` and `indexeddb` are boundary-separated (the chrome_storage
 * adapter may never import from `indexeddb`), so this neutral leaf lets both
 * sides assert against the same list instead of hand-maintaining copies.
 */

export const EVIDENCE_AUTHORITY = 'indexeddb' as const;

export type EvidenceAuthority = typeof EVIDENCE_AUTHORITY;

/**
 * The future feature stores reserved for their owning stories. Neither the
 * IndexedDB production registry nor the Chrome storage preference adapter may
 * carry any of these names before the owning story lands.
 */
export const FORBIDDEN_SPECULATIVE_STORES = Object.freeze([
  'consents',
  'sessions',
  'events',
  'mediaChunks',
  'streamHealth',
  'reviewChanges',
  'diagnostics',
  'producerWatermarks',
  'gapJournal',
  'deletionTombstones',
] as const);

export type ForbiddenSpeculativeStore =
  (typeof FORBIDDEN_SPECULATIVE_STORES)[number];
