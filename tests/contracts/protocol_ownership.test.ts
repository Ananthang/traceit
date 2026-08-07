import {z} from 'zod';
import {describe, expect, test} from 'vitest';

import {
  COMMAND_DISCRIMINANTS,
  CONTEXTS,
  ENVELOPE_KEYS,
  EVENT_DISCRIMINANTS,
  HEADER_KEYS,
  LEGAL_ROUTES,
  MAX_RESULT_TEXT,
  MESSAGE_KINDS,
  PROTOCOL_VERSION,
  RESULT_CODES,
  assertCatalogClosed,
  assertCommandCatalogClosed,
  assertEventCatalogClosed,
  assertStrictPayloadSchema,
  commandDiscriminants,
  createNonceLedger,
  eventDiscriminants,
  fail,
  lookupCommand,
  lookupEvent,
  ok,
} from '../../src/protocol/contract';
import type {
  CommandDiscriminant,
  EventDiscriminant,
  PayloadSchema,
} from '../../src/protocol/contract';
import {
  assertOwningStories,
  installCommandPayloadSchema,
  resetCommandPayloadSchema,
} from '../../src/protocol/commands/catalog';
import {
  installEventPayloadSchema,
  resetEventPayloadSchema,
} from '../../src/protocol/events/catalog';
import * as contract from '../../src/protocol/contract';

describe('ARCH-27..29 canonical protocol ownership', () => {
  test('AC-NFR-18.1 enumerates exactly the initial runtime-context catalog', () => {
    expect([...CONTEXTS]).toEqual([
      'popup',
      'service-worker',
      'content',
      'main-world',
      'offscreen',
      'workspace',
    ]);
    expect(MESSAGE_KINDS).toEqual(['command', 'event']);
    expect(PROTOCOL_VERSION).toBe(1);
  });

  test('ARCH-28 reserves exactly the command discriminants and nothing else', () => {
    expect([...COMMAND_DISCRIMINANTS]).toEqual([
      'session.start',
      'session.pause',
      'session.resume',
      'session.stop',
      'session.recover',
      'hud.focus',
      'events.appendBatch',
      'media.finalize',
      'review.applyChange',
      'archive.export',
    ]);
  });

  test('ARCH-28 reserves exactly the event discriminants and nothing else', () => {
    expect([...EVENT_DISCRIMINANTS]).toEqual([
      'session.stateChanged',
      'stream.healthChanged',
      'events.batchAcknowledged',
      'media.chunkStored',
      'session.limitWarning',
      'session.finalized',
      'archive.progressed',
    ]);
  });

  test('ARCH-29 commands and events are distinct discriminated unions', () => {
    const commands = new Set<string>(commandDiscriminants());
    const events = new Set<string>(eventDiscriminants());
    for (const command of commands) expect(events.has(command)).toBe(false);
    for (const event of events) expect(commands.has(event)).toBe(false);
  });

  test('AD-2 the unknown-key allowlist is derived from the header schema', () => {
    expect([...HEADER_KEYS]).toEqual([
      'protocol_version',
      'message_type',
      'source',
      'destination',
      'session_id',
      'discriminant',
      'origin',
      'nonce',
    ]);
    for (const key of HEADER_KEYS) expect(ENVELOPE_KEYS.has(key)).toBe(true);
    expect(ENVELOPE_KEYS.has('payload')).toBe(true);
    expect(ENVELOPE_KEYS.size).toBe(HEADER_KEYS.length + 1);
  });

  test('AD-2 the legal route set is closed and never self-addressed', () => {
    const contexts = new Set<string>(CONTEXTS);
    for (const route of LEGAL_ROUTES) {
      const [source, destination] = route.split('>');
      expect(contexts.has(String(source))).toBe(true);
      expect(contexts.has(String(destination))).toBe(true);
      expect(source).not.toBe(destination);
    }
    expect(new Set<string>(LEGAL_ROUTES).size).toBe(LEGAL_ROUTES.length);
  });

  test('AD-2 result codes are unique and stable uppercase identifiers', () => {
    expect(new Set<string>(RESULT_CODES).size).toBe(RESULT_CODES.length);
    for (const code of RESULT_CODES) {
      expect(code).toBe(code.toUpperCase());
    }
  });

  test('AD-2 the public contract exposes no schema-mutation seam', () => {
    for (const seam of [
      'installCommandPayloadSchema',
      'installEventPayloadSchema',
      'resetCommandPayloadSchema',
      'resetEventPayloadSchema',
      '__test_seams',
    ]) {
      expect(Object.hasOwn(contract, seam)).toBe(false);
    }
  });

  test('AD-2 catalog closures accept the shipped catalogs', () => {
    expect(() => assertCommandCatalogClosed()).not.toThrow();
    expect(() => assertEventCatalogClosed()).not.toThrow();
  });

  test('AD-2 every reserved member is unavailable until its story installs a schema', () => {
    for (const discriminant of commandDiscriminants()) {
      const entry = lookupCommand(discriminant);
      expect(entry?.schema).toBe(null);
      expect(entry?.owningStory.length).toBeGreaterThan(0);
    }
    for (const discriminant of eventDiscriminants()) {
      const entry = lookupEvent(discriminant);
      expect(entry?.schema).toBe(null);
      expect(entry?.owningStory.length).toBeGreaterThan(0);
    }
  });

  test('AD-2 unknown discriminants are not in either catalog', () => {
    expect(lookupCommand('session.start.typo')).toBe(undefined);
    expect(lookupCommand('session.stateChanged')).toBe(undefined);
    expect(lookupEvent('session.start')).toBe(undefined);
    expect(lookupEvent('not.a.real.discriminant')).toBe(undefined);
  });

  test('AD-2 a looked-up entry is a frozen snapshot, not the live catalog', () => {
    const entry = lookupCommand('session.start');
    expect(Object.isFrozen(entry)).toBe(true);
    expect(lookupCommand('session.start')?.schema).toBe(null);
  });
});

describe('AD-2 catalog closure negative paths', () => {
  test('rejects a leaked catalog with extra entries', () => {
    const catalog = {a: {discriminant: 'a'}, b: {discriminant: 'b'}};
    expect(() =>
      assertCatalogClosed(catalog, ['a'], 'LEAK', 'DRIFT'),
    ).toThrowError(/LEAK:extra/u);
  });

  test('rejects a catalog that is missing a reserved entry', () => {
    const catalog = {a: {discriminant: 'a'}};
    expect(() =>
      assertCatalogClosed(catalog, ['a', 'b'], 'LEAK', 'DRIFT'),
    ).toThrowError(/LEAK:missing/u);
  });

  test('rejects a drifted catalog with a mismatched key', () => {
    const catalog = {a: {discriminant: 'a'}, c: {discriminant: 'c'}};
    expect(() =>
      assertCatalogClosed(catalog, ['a', 'b'], 'LEAK', 'DRIFT'),
    ).toThrowError(/DRIFT:c:b/u);
  });

  test('rejects an entry whose own discriminant field does not match its key', () => {
    const catalog = {
      a: {discriminant: 'a'},
      b: {discriminant: 'archive.export'},
    };
    expect(() =>
      assertCatalogClosed(catalog, ['a', 'b'], 'LEAK', 'DRIFT'),
    ).toThrowError(/DRIFT:b:archive\.export/u);
  });

  test('accepts an exact closed catalog', () => {
    const catalog = {a: {discriminant: 'a'}, b: {discriminant: 'b'}};
    expect(() =>
      assertCatalogClosed(catalog, ['a', 'b'], 'LEAK', 'DRIFT'),
    ).not.toThrow();
  });

  test('rejects a catalog entry with no owning story', () => {
    expect(() =>
      assertOwningStories({a: {owningStory: ''}}, 'UNOWNED'),
    ).toThrowError(/UNOWNED:a/u);
    expect(() =>
      assertOwningStories({a: {owningStory: '1.8'}}, 'UNOWNED'),
    ).not.toThrow();
  });
});

describe('AC-2 the payload schema seam is strict and single-install', () => {
  test('rejects a schema that is not an object schema', () => {
    expect(() => assertStrictPayloadSchema(z.string())).toThrowError(
      /PAYLOAD_SCHEMA_NOT_OBJECT/u,
    );
  });

  test('rejects a permissive object schema that would strip unknown keys', () => {
    expect(() =>
      assertStrictPayloadSchema(z.object({mark: z.string()})),
    ).toThrowError(/PAYLOAD_SCHEMA_NOT_STRICT/u);
  });

  test('accepts a strict object schema', () => {
    expect(() =>
      assertStrictPayloadSchema(z.strictObject({mark: z.string()})),
    ).not.toThrow();
  });

  test('a permissive schema can never be installed for a reserved discriminant', () => {
    const permissive: PayloadSchema = z.object({mark: z.string()});
    expect(() =>
      installCommandPayloadSchema('session.start', permissive),
    ).toThrowError(/PAYLOAD_SCHEMA_NOT_STRICT/u);
    expect(() =>
      installEventPayloadSchema('session.stateChanged', permissive),
    ).toThrowError(/PAYLOAD_SCHEMA_NOT_STRICT/u);
    expect(lookupCommand('session.start')?.schema).toBe(null);
  });

  test('a second install cannot silently replace an owning story schema', () => {
    const strict = z.strictObject({mark: z.string()});
    installCommandPayloadSchema('session.start', strict);
    try {
      expect(() =>
        installCommandPayloadSchema('session.start', strict),
      ).toThrowError(/COMMAND_SCHEMA_ALREADY_INSTALLED/u);
    } finally {
      resetCommandPayloadSchema('session.start');
    }
    installEventPayloadSchema('session.stateChanged', strict);
    try {
      expect(() =>
        installEventPayloadSchema('session.stateChanged', strict),
      ).toThrowError(/EVENT_SCHEMA_ALREADY_INSTALLED/u);
    } finally {
      resetEventPayloadSchema('session.stateChanged');
    }
  });

  test('an unlisted discriminant is a defined rejection, not a TypeError', () => {
    const strict = z.strictObject({mark: z.string()});
    const fakeCommand = 'session.nope' as CommandDiscriminant;
    const fakeEvent = 'session.nope' as EventDiscriminant;
    expect(() => installCommandPayloadSchema(fakeCommand, strict)).toThrowError(
      /COMMAND_DISCRIMINANT_UNKNOWN/u,
    );
    expect(() => resetCommandPayloadSchema(fakeCommand)).toThrowError(
      /COMMAND_DISCRIMINANT_UNKNOWN/u,
    );
    expect(() => installEventPayloadSchema(fakeEvent, strict)).toThrowError(
      /EVENT_DISCRIMINANT_UNKNOWN/u,
    );
    expect(() => resetEventPayloadSchema(fakeEvent)).toThrowError(
      /EVENT_DISCRIMINANT_UNKNOWN/u,
    );
  });
});

describe('AD-2 Result envelope bound and sanitized shape', () => {
  test('success carries only the value', () => {
    expect(ok('payload')).toEqual({ok: true, value: 'payload'});
  });

  test('failure carries a stable code, retryability, and bounded details', () => {
    const result = fail('PAYLOAD_INVALID', 'strict schema rejected', false, [
      'field:mark',
    ]);
    if (result.ok) throw new Error('expected failure');
    expect(result.code).toBe('PAYLOAD_INVALID');
    expect(result.retryable).toBe(false);
    expect(result.details).toEqual(['field:mark']);
  });

  test('failure without details omits the details field', () => {
    const result = fail('ENVELOPE_MALFORMED', 'malformed');
    if (result.ok) throw new Error('expected failure');
    expect(result.details).toBe(undefined);
  });

  test('an over-long message is truncated, never thrown on', () => {
    const result = fail('ENVELOPE_MALFORMED', 'x'.repeat(MAX_RESULT_TEXT + 44));
    if (result.ok) throw new Error('expected failure');
    expect(result.message.length).toBe(MAX_RESULT_TEXT);
  });

  test('an over-long detail is truncated, never thrown on', () => {
    const result = fail('ENVELOPE_MALFORMED', 'ok', true, [
      'y'.repeat(MAX_RESULT_TEXT + 44),
      'short',
    ]);
    if (result.ok) throw new Error('expected failure');
    expect(result.retryable).toBe(true);
    expect(result.details?.[0]?.length).toBe(MAX_RESULT_TEXT);
    expect(result.details?.[1]).toBe('short');
  });

  test('truncation never splits a surrogate pair', () => {
    const pair = '\uD83D\uDE00';
    const long = pair.repeat(MAX_RESULT_TEXT + 10);
    const result = fail('ENVELOPE_MALFORMED', long);
    if (result.ok) throw new Error('expected failure');
    expect(Array.from(result.message).length).toBe(MAX_RESULT_TEXT);
    for (const char of result.message) {
      expect(char.codePointAt(0)).toBeGreaterThan(0xffff);
    }
  });
});

describe('AC-NFR-37.1 the contract owns the nonce ledger', () => {
  test('a nonce is spendable exactly once per session', () => {
    const ledger = createNonceLedger();
    expect(ledger.consume('sess_a', 'nonce_one')).toBe(true);
    expect(ledger.consume('sess_a', 'nonce_one')).toBe(false);
    // The same nonce under a different session is a different fact.
    expect(ledger.consume('sess_b', 'nonce_one')).toBe(true);
  });

  test('the ledger is bounded and evicts its oldest entries', () => {
    const ledger = createNonceLedger(2);
    expect(ledger.consume('s', 'a')).toBe(true);
    expect(ledger.consume('s', 'b')).toBe(true);
    expect(ledger.consume('s', 'c')).toBe(true);
    // 'a' was evicted by the capacity bound, so it is spendable again; 'c'
    // is still remembered.
    expect(ledger.consume('s', 'c')).toBe(false);
    expect(ledger.consume('s', 'a')).toBe(true);
  });
});
