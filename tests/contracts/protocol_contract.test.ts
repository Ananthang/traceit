import {z} from 'zod';
import {afterEach, describe, expect, test} from 'vitest';

import {
  MAX_PAYLOAD_BYTES,
  MAX_PAYLOAD_DEPTH,
  MAX_PAYLOAD_NODES,
  MAX_RESULT_TEXT,
  assertHeaderFieldCodes,
  createNonceLedger,
  isLegalRoute,
  isPageBridge,
  routeKey,
  validateMessage,
} from '../../src/protocol/contract';
import type {
  BridgeEvidence,
  Context,
  Result,
  RuntimeEvidence,
  ValidatedMessage,
} from '../../src/protocol/contract';
// Subordinate import on purpose: the schema-install seams are no longer part of
// the production public barrel, so an owning story (and these tests) reach the
// catalog module directly.
import {
  installCommandPayloadSchema,
  resetCommandPayloadSchema,
} from '../../src/protocol/commands/catalog';
import {
  installEventPayloadSchema,
  resetEventPayloadSchema,
} from '../../src/protocol/events/catalog';

type Envelope = Record<string, unknown>;

const SESSION = 'sess_abc123';
const NONCE = 'nonce_abcdefghij1234';
const ORIGIN = 'https://example.com';

function base(overrides: Envelope = {}): Envelope {
  return {
    protocol_version: 1,
    message_type: 'command',
    source: 'popup',
    destination: 'service-worker',
    session_id: SESSION,
    discriminant: 'session.start',
    payload: {mark: 'first'},
    ...overrides,
  };
}

function bridgeMessage(overrides: Envelope = {}): Envelope {
  return base({
    source: 'main-world',
    destination: 'content',
    discriminant: 'hud.focus',
    origin: ORIGIN,
    nonce: NONCE,
    ...overrides,
  });
}

function runtimeEvidence(
  overrides: Partial<RuntimeEvidence> = {},
): RuntimeEvidence {
  const defaults: RuntimeEvidence = {
    kind: 'runtime',
    observedSource: 'popup',
    expectedSessionId: SESSION,
  };
  return {...defaults, ...overrides};
}

const WINDOW_IDENTITY = {label: 'main-world window'};

function bridgeEvidence(
  overrides: Partial<BridgeEvidence> = {},
): BridgeEvidence {
  const defaults: BridgeEvidence = {
    kind: 'bridge',
    observedSource: 'main-world',
    expectedSessionId: SESSION,
    observedOrigin: ORIGIN,
    sessionNonce: NONCE,
    observedWindowIdentity: WINDOW_IDENTITY,
    expectedWindowIdentity: WINDOW_IDENTITY,
    nonceLedger: createNonceLedger(),
  };
  return {...defaults, ...overrides};
}

function failureCode(result: Result<ValidatedMessage>): string {
  if (result.ok) throw new Error('expected failure, got success');
  return result.code;
}

const strictMark = z.strictObject({mark: z.string().min(1)});

describe('AD-2 envelope structure and unknown keys', () => {
  test('AC-NFR-37 non-object, null, array and undefined inputs are malformed', () => {
    for (const input of [null, undefined, 'not-an-envelope', [1, 2, 3], 7]) {
      expect(failureCode(validateMessage(input, runtimeEvidence()))).toBe(
        'ENVELOPE_MALFORMED',
      );
    }
  });

  test('ARCH-27 foreign string keys are rejected, not stripped', () => {
    expect(
      failureCode(validateMessage(base({extra: 'nope'}), runtimeEvidence())),
    ).toBe('UNKNOWN_KEY_REJECTED');
  });

  test('ARCH-27 symbol-keyed envelope properties are rejected', () => {
    const withSymbol = base();
    withSymbol[Symbol('smuggled').toString()] = 'x';
    const raw: Envelope = base();
    Object.defineProperty(raw, Symbol('smuggled'), {
      value: 'x',
      enumerable: true,
    });
    expect(failureCode(validateMessage(raw, runtimeEvidence()))).toBe(
      'UNKNOWN_KEY_REJECTED',
    );
  });

  test('AD-2 out-of-order envelope keys are still recognized', () => {
    const ordered: Envelope = {
      payload: {mark: 'first'},
      discriminant: 'session.start',
      session_id: SESSION,
      destination: 'service-worker',
      source: 'popup',
      message_type: 'command',
      protocol_version: 1,
    };
    expect(failureCode(validateMessage(ordered, runtimeEvidence()))).toBe(
      'PAYLOAD_UNAVAILABLE',
    );
  });

  test('ARCH-27 each malformed header field maps to its own stable code', () => {
    const cases: ReadonlyArray<[Envelope, string]> = [
      [base({protocol_version: 2}), 'PROTOCOL_VERSION_UNSUPPORTED'],
      [base({protocol_version: 99}), 'PROTOCOL_VERSION_UNSUPPORTED'],
      [base({message_type: 'rpc'}), 'MESSAGE_TYPE_UNKNOWN'],
      [base({source: 'toolbar'}), 'SOURCE_UNKNOWN'],
      [base({destination: 'toolbar'}), 'DESTINATION_UNKNOWN'],
      [base({session_id: 'has spaces'}), 'SESSION_MISBOUND'],
      [base({session_id: ''}), 'SESSION_MISBOUND'],
      [bridgeMessage({origin: 'ftp://example.com'}), 'ORIGIN_SPOOFED'],
      [bridgeMessage({nonce: 'short'}), 'NONCE_INVALID'],
    ];
    for (const [envelope, code] of cases) {
      const evidence =
        envelope['source'] === 'main-world'
          ? bridgeEvidence()
          : runtimeEvidence();
      expect(failureCode(validateMessage(envelope, evidence))).toBe(code);
    }
  });

  test('ARCH-27 an unmapped header issue falls back to malformed', () => {
    const {discriminant: _dropped, ...missing} = base();
    void _dropped;
    expect(failureCode(validateMessage(missing, runtimeEvidence()))).toBe(
      'ENVELOPE_MALFORMED',
    );
    expect(
      failureCode(validateMessage(base({discriminant: ''}), runtimeEvidence())),
    ).toBe('ENVELOPE_MALFORMED');
  });

  test('AD-2 the field/code map never drifts from the header schema', () => {
    expect(() => assertHeaderFieldCodes()).not.toThrow();
    expect(() =>
      assertHeaderFieldCodes({not_a_header: 'ENVELOPE_MALFORMED'}, ['source']),
    ).toThrowError(/HEADER_FIELD_CODE_DRIFT:not_a_header/u);
  });

  test('AD-2 every non-discriminant header key maps to a specific result code', () => {
    const nonDiscriminantHeaderKeys = [
      'protocol_version',
      'message_type',
      'source',
      'destination',
      'session_id',
      'origin',
      'nonce',
    ];
    for (const key of nonDiscriminantHeaderKeys) {
      const overrides: Envelope = {};
      if (key === 'protocol_version') overrides.protocol_version = 99;
      if (key === 'message_type') overrides.message_type = 'unknown';
      if (key === 'source') overrides.source = 'invalid';
      if (key === 'destination') overrides.destination = 'invalid';
      if (key === 'session_id') overrides.session_id = '';
      if (key === 'origin') overrides.origin = 'invalid-origin';
      if (key === 'nonce') overrides.nonce = 'short';

      const env = key === 'origin' || key === 'nonce' ? bridgeMessage(overrides) : base(overrides);
      const evidence = key === 'origin' || key === 'nonce' ? bridgeEvidence() : runtimeEvidence();
      const code = failureCode(validateMessage(env, evidence));
      expect(code).not.toBe('ENVELOPE_MALFORMED');
    }
  });
});

describe('AD-2 route allowlist', () => {
  test('AD-2 every declared legal route is accepted by the route guard', () => {
    expect(isLegalRoute('popup', 'service-worker')).toBe(true);
    expect(isLegalRoute('service-worker', 'workspace')).toBe(true);
    expect(routeKey('popup', 'service-worker')).toBe('popup>service-worker');
  });

  test('AD-2 a self-addressed message is a routing mismatch', () => {
    expect(
      failureCode(
        validateMessage(
          base({source: 'popup', destination: 'popup'}),
          runtimeEvidence(),
        ),
      ),
    ).toBe('ROUTING_MISMATCH');
  });

  test('AD-2 undeclared routes are rejected even between known contexts', () => {
    const illegal: ReadonlyArray<[Context, Context]> = [
      ['main-world', 'service-worker'],
      ['main-world', 'offscreen'],
      ['content', 'workspace'],
      ['popup', 'main-world'],
      ['popup', 'content'],
    ];
    for (const [source, destination] of illegal) {
      expect(isLegalRoute(source, destination)).toBe(false);
      expect(
        failureCode(
          validateMessage(base({source, destination}), runtimeEvidence()),
        ),
      ).toBe('ROUTING_MISMATCH');
    }
  });

  test('AD-2 the page bridge is exactly main-world paired with content', () => {
    expect(isPageBridge('main-world', 'content')).toBe(true);
    expect(isPageBridge('content', 'main-world')).toBe(true);
    expect(isPageBridge('popup', 'service-worker')).toBe(false);
    // An illegal route is never a bridge, so it can never skip origin/nonce.
    expect(isPageBridge('main-world', 'service-worker')).toBe(false);
  });
});

describe('AC-NFR-29.2 trusted evidence is required, never optional', () => {
  test('AD-2 runtime evidence on a bridge route is refused', () => {
    expect(
      failureCode(validateMessage(bridgeMessage(), runtimeEvidence())),
    ).toBe('EVIDENCE_MISSING');
  });

  test('AD-2 bridge evidence on a runtime route is refused', () => {
    expect(failureCode(validateMessage(base(), bridgeEvidence()))).toBe(
      'EVIDENCE_MISSING',
    );
  });

  test('AC-NFR-29.2 session binding must match the active session', () => {
    expect(
      failureCode(
        validateMessage(
          base(),
          runtimeEvidence({expectedSessionId: 'sess_other'}),
        ),
      ),
    ).toBe('SESSION_BINDING_MISMATCH');
  });

  test('AC-NFR-29.2 a matching session binding passes the binding gate', () => {
    installCommandPayloadSchema('session.start', strictMark);
    try {
      const result = validateMessage(base(), runtimeEvidence());
      expect(result.ok).toBe(true);
    } finally {
      resetCommandPayloadSchema('session.start');
    }
  });

  test('AC-NFR-29.2 a declared source that the adapter did not observe is refused', () => {
    expect(
      failureCode(
        validateMessage(
          base({source: 'content', destination: 'service-worker'}),
          runtimeEvidence({observedSource: 'popup'}),
        ),
      ),
    ).toBe('SOURCE_IDENTITY_WRONG');
  });
});

describe('AC-NFR-37 page-bridge origin, identity and nonce', () => {
  afterEach(() => {
    resetCommandPayloadSchema('hud.focus');
  });

  function installFocus(): void {
    installCommandPayloadSchema(
      'hud.focus',
      z.strictObject({mark: z.string()}),
    );
  }

  test('AC-NFR-37.2 a missing or spoofed origin is refused', () => {
    const {origin: _dropped, ...withoutOrigin} = bridgeMessage();
    void _dropped;
    expect(failureCode(validateMessage(withoutOrigin, bridgeEvidence()))).toBe(
      'ORIGIN_SPOOFED',
    );
    expect(
      failureCode(
        validateMessage(
          bridgeMessage({origin: 'https://attacker.com'}),
          bridgeEvidence(),
        ),
      ),
    ).toBe('ORIGIN_SPOOFED');
  });

  test('AC-NFR-29.2 the contract, not the adapter, decides window identity', () => {
    expect(
      failureCode(
        validateMessage(
          bridgeMessage(),
          bridgeEvidence({observedWindowIdentity: {label: 'other window'}}),
        ),
      ),
    ).toBe('SOURCE_IDENTITY_WRONG');
  });

  test('AC-NFR-37.1 a missing or mismatched nonce is refused', () => {
    const {nonce: _dropped, ...withoutNonce} = bridgeMessage();
    void _dropped;
    expect(failureCode(validateMessage(withoutNonce, bridgeEvidence()))).toBe(
      'NONCE_INVALID',
    );
    expect(
      failureCode(
        validateMessage(
          bridgeMessage({nonce: 'nonce_zzzzzzzzzz9999'}),
          bridgeEvidence(),
        ),
      ),
    ).toBe('NONCE_INVALID');
  });

  test('AC-NFR-37.1 a replayed nonce is refused by the contract-owned ledger', () => {
    installFocus();
    const evidence = bridgeEvidence();
    const first = validateMessage(
      bridgeMessage({payload: {mark: 'a'}}),
      evidence,
    );
    expect(first.ok).toBe(true);
    const replay = validateMessage(
      bridgeMessage({payload: {mark: 'a'}}),
      evidence,
    );
    expect(failureCode(replay)).toBe('NONCE_REPLAYED');
  });

  test('AC-NFR-37.1 a rejected payload does not burn the sender nonce', () => {
    const evidence = bridgeEvidence();
    expect(failureCode(validateMessage(bridgeMessage(), evidence))).toBe(
      'PAYLOAD_UNAVAILABLE',
    );
    installFocus();
    const retried = validateMessage(
      bridgeMessage({payload: {mark: 'a'}}),
      evidence,
    );
    expect(retried.ok).toBe(true);
  });

  test('AD-2 origin and nonce are forbidden off the page bridge', () => {
    expect(
      failureCode(validateMessage(base({origin: ORIGIN}), runtimeEvidence())),
    ).toBe('BRIDGE_FIELD_FORBIDDEN');
    expect(
      failureCode(validateMessage(base({nonce: NONCE}), runtimeEvidence())),
    ).toBe('BRIDGE_FIELD_FORBIDDEN');
  });

  test('AD-2 a fully confirmed bridge command is accepted with its wire fields', () => {
    installFocus();
    const result = validateMessage(
      bridgeMessage({payload: {mark: 'panel'}}),
      bridgeEvidence(),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.origin).toBe(ORIGIN);
      expect(result.value.nonce).toBe(NONCE);
      expect(result.value.messageType).toBe('command');
      expect(result.value.payload).toEqual({mark: 'panel'});
    }
  });

  test('AC-NFR-37.1 a replayed bridge EVENT is refused on the same ledger', () => {
    installEventPayloadSchema(
      'session.stateChanged',
      z.strictObject({state: z.literal('recording')}),
    );
    try {
      const evidence = bridgeEvidence({observedSource: 'content'});
      const event = (): Envelope =>
        bridgeMessage({
          message_type: 'event',
          source: 'content',
          destination: 'main-world',
          discriminant: 'session.stateChanged',
          payload: {state: 'recording'},
        });
      expect(validateMessage(event(), evidence).ok).toBe(true);
      expect(failureCode(validateMessage(event(), evidence))).toBe(
        'NONCE_REPLAYED',
      );
    } finally {
      resetEventPayloadSchema('session.stateChanged');
    }
  });

  test('AD-2 the content-to-main-world direction is also a bridge', () => {
    installFocus();
    const result = validateMessage(
      bridgeMessage({
        source: 'content',
        destination: 'main-world',
        payload: {mark: 'panel'},
      }),
      bridgeEvidence({observedSource: 'content'}),
    );
    expect(result.ok).toBe(true);
  });
});

describe('AC-NFR-37.1 payload shape is bounded before serialization', () => {
  test('AD-2 non-finite and unsafe integers are rejected', () => {
    for (const value of [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      Number.MAX_SAFE_INTEGER + 2,
      -(Number.MAX_SAFE_INTEGER + 2),
    ]) {
      expect(
        failureCode(validateMessage(base({payload: value}), runtimeEvidence())),
      ).toBe('NUMERIC_UNSAFE');
    }
    expect(
      failureCode(
        validateMessage(
          base({payload: {depth: Number.NaN}}),
          runtimeEvidence(),
        ),
      ),
    ).toBe('NUMERIC_UNSAFE');
  });

  test('AD-2 safe numbers, strings, booleans, null and arrays are accepted shapes', () => {
    installCommandPayloadSchema(
      'session.start',
      z.strictObject({
        count: z.number(),
        ratio: z.number(),
        flag: z.boolean(),
        blank: z.null(),
        list: z.array(z.string()),
      }),
    );
    try {
      const result = validateMessage(
        base({
          payload: {
            count: Number.MAX_SAFE_INTEGER,
            ratio: 1.5,
            flag: true,
            blank: null,
            list: ['a', 'b'],
          },
        }),
        runtimeEvidence(),
      );
      expect(result.ok).toBe(true);
    } finally {
      resetCommandPayloadSchema('session.start');
    }
  });

  test('AD-2 non-JSON values are reported as unserializable, not oversized', () => {
    const circular: Record<string, unknown> = {self: null};
    circular['self'] = circular;
    const withThrowingGetter = {};
    Object.defineProperty(withThrowingGetter, 'boom', {
      enumerable: true,
      get(): never {
        throw new Error('hostile getter');
      },
    });
    const withSymbolKey = {};
    Object.defineProperty(withSymbolKey, Symbol('hidden'), {
      value: 1,
      enumerable: true,
    });

    for (const payload of [
      (): void => undefined,
      10n,
      Symbol('nope'),
      new Map([['a', 1]]),
      new Set([1]),
      new Date(),
      /regex/u,
      circular,
      withThrowingGetter,
      withSymbolKey,
      {nested: {deeper: undefined}},
    ]) {
      expect(
        failureCode(validateMessage(base({payload}), runtimeEvidence())),
      ).toBe('PAYLOAD_NOT_SERIALIZABLE');
    }
  });

  test('AD-2 a hostile deeply nested payload is bounded, not a stack overflow', () => {
    let nested: Record<string, unknown> = {};
    for (let i = 0; i < MAX_PAYLOAD_DEPTH + 10; i += 1) {
      nested = {inner: nested};
    }
    expect(() =>
      validateMessage(base({payload: nested}), runtimeEvidence()),
    ).not.toThrow();
    expect(
      failureCode(validateMessage(base({payload: nested}), runtimeEvidence())),
    ).toBe('PAYLOAD_TOO_DEEP');
  });

  test('AD-2 a payload with too many nodes is rejected before serialization', () => {
    const wide = Array.from({length: MAX_PAYLOAD_NODES + 2}, () => 1);
    expect(
      failureCode(validateMessage(base({payload: wide}), runtimeEvidence())),
    ).toBe('PAYLOAD_OVERSIZED');
  });

  test('AD-2 an absent payload is unavailable, not malformed', () => {
    const {payload: _dropped, ...withoutPayload} = base();
    void _dropped;
    expect(
      failureCode(validateMessage(withoutPayload, runtimeEvidence())),
    ).toBe('PAYLOAD_UNAVAILABLE');
  });

  test('AD-2 oversized payloads are rejected, counting real UTF-8 bytes', () => {
    const ascii = 'x'.repeat(MAX_PAYLOAD_BYTES + 1);
    expect(
      failureCode(validateMessage(base({payload: ascii}), runtimeEvidence())),
    ).toBe('PAYLOAD_OVERSIZED');
    // One astral character is four UTF-8 bytes, so a quarter as many exceed
    // the same bound.
    const astral = '\u{1f600}'.repeat(MAX_PAYLOAD_BYTES / 4);
    expect(
      failureCode(validateMessage(base({payload: astral}), runtimeEvidence())),
    ).toBe('PAYLOAD_OVERSIZED');
  });

  test('AD-2 validation neither mutates its input nor throws', () => {
    const input = base();
    const snapshot = JSON.stringify(input);
    expect(() => validateMessage(input, runtimeEvidence())).not.toThrow();
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  test('AC-NFR-20.1 seeded secrets never leak into sanitized errors', () => {
    const secret = 'SUPER_SECRET_VALUE_98765';
    const result = validateMessage(
      base({payload: {token: secret}}),
      runtimeEvidence(),
    );
    expect(failureCode(result)).toBe('PAYLOAD_UNAVAILABLE');
    if (!result.ok) {
      expect(result.message).not.toContain(secret);
      expect(result.details ?? []).toEqual([]);
      expect(result.message.length).toBeLessThanOrEqual(MAX_RESULT_TEXT);
    }
  });
});

describe('ARCH-28..29 catalog resolution and the payload schema seam', () => {
  afterEach(() => {
    resetCommandPayloadSchema('session.start');
    resetEventPayloadSchema('session.stateChanged');
  });

  test('ARCH-28 unknown discriminants are rejected', () => {
    for (const discriminant of ['session.begin', 'archive.exported']) {
      expect(
        failureCode(validateMessage(base({discriminant}), runtimeEvidence())),
      ).toBe('DISCRIMINANT_UNKNOWN');
    }
  });

  test('ARCH-29 a command carried as an event, and the reverse, are mismatches', () => {
    expect(
      failureCode(
        validateMessage(
          base({
            message_type: 'event',
            source: 'service-worker',
            destination: 'popup',
            discriminant: 'session.start',
          }),
          runtimeEvidence({observedSource: 'service-worker'}),
        ),
      ),
    ).toBe('MESSAGE_TYPE_MISMATCH');
    expect(
      failureCode(
        validateMessage(
          base({discriminant: 'session.stateChanged'}),
          runtimeEvidence(),
        ),
      ),
    ).toBe('MESSAGE_TYPE_MISMATCH');
  });

  test('ARCH-29 every reserved discriminant fails closed until its story installs a schema', () => {
    const commands: ReadonlyArray<string> = [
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
    ];
    for (const discriminant of commands) {
      expect(
        failureCode(validateMessage(base({discriminant}), runtimeEvidence())),
      ).toBe('PAYLOAD_UNAVAILABLE');
    }
    const events: ReadonlyArray<string> = [
      'session.stateChanged',
      'stream.healthChanged',
      'events.batchAcknowledged',
      'media.chunkStored',
      'session.limitWarning',
      'session.finalized',
      'archive.progressed',
    ];
    for (const discriminant of events) {
      expect(
        failureCode(
          validateMessage(
            base({
              message_type: 'event',
              source: 'service-worker',
              destination: 'popup',
              discriminant,
            }),
            runtimeEvidence({observedSource: 'service-worker'}),
          ),
        ),
      ).toBe('PAYLOAD_UNAVAILABLE');
    }
  });

  test('AC-NFR-18.1 every runtime context can be exercised on a legal route', () => {
    const routes: ReadonlyArray<[Context, Context, Context]> = [
      ['popup', 'service-worker', 'popup'],
      ['content', 'service-worker', 'content'],
      ['offscreen', 'service-worker', 'offscreen'],
      ['workspace', 'service-worker', 'workspace'],
      ['service-worker', 'popup', 'service-worker'],
    ];
    for (const [source, destination, observed] of routes) {
      expect(
        failureCode(
          validateMessage(
            base({source, destination}),
            runtimeEvidence({observedSource: observed}),
          ),
        ),
      ).toBe('PAYLOAD_UNAVAILABLE');
    }
  });

  test('ARCH-28 a strict owning schema accepts a valid payload and returns it', () => {
    installCommandPayloadSchema('session.start', strictMark);
    const result = validateMessage(base(), runtimeEvidence());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.discriminant).toBe('session.start');
      expect(result.value.messageType).toBe('command');
      expect(result.value.payload).toEqual({mark: 'first'});
      expect(result.value.origin).toBe(undefined);
    }
  });

  test('ARCH-28 a payload that fails the strict owning schema is invalid', () => {
    installCommandPayloadSchema('session.start', strictMark);
    expect(
      failureCode(
        validateMessage(base({payload: {mark: 9}}), runtimeEvidence()),
      ),
    ).toBe('PAYLOAD_INVALID');
    expect(
      failureCode(
        validateMessage(base({payload: {extra: 'nope'}}), runtimeEvidence()),
      ),
    ).toBe('PAYLOAD_INVALID');
  });

  test('ARCH-29 an owning event schema accepts a validated event', () => {
    installEventPayloadSchema(
      'session.stateChanged',
      z.strictObject({state: z.literal('recording')}),
    );
    const result = validateMessage(
      base({
        message_type: 'event',
        source: 'service-worker',
        destination: 'popup',
        discriminant: 'session.stateChanged',
        payload: {state: 'recording'},
      }),
      runtimeEvidence({observedSource: 'service-worker'}),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.messageType).toBe('event');
      expect(result.value.payload).toEqual({state: 'recording'});
    }
  });

  test('ARCH-29 an event payload that fails its schema is invalid', () => {
    installEventPayloadSchema(
      'session.stateChanged',
      z.strictObject({state: z.literal('recording')}),
    );
    expect(
      failureCode(
        validateMessage(
          base({
            message_type: 'event',
            source: 'service-worker',
            destination: 'popup',
            discriminant: 'session.stateChanged',
            payload: {state: 'paused'},
          }),
          runtimeEvidence({observedSource: 'service-worker'}),
        ),
      ),
    ).toBe('PAYLOAD_INVALID');
  });

  test('ARCH-28 resetting the schema restores fail-closed unavailability', () => {
    installCommandPayloadSchema('session.start', strictMark);
    resetCommandPayloadSchema('session.start');
    expect(failureCode(validateMessage(base(), runtimeEvidence()))).toBe(
      'PAYLOAD_UNAVAILABLE',
    );
  });
});
