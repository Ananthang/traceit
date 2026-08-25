import {z} from 'zod';

import {
  ENVELOPE_KEYS,
  HEADER_KEYS,
  MAX_PAYLOAD_BYTES,
  MAX_PAYLOAD_DEPTH,
  MAX_PAYLOAD_NODES,
  type BridgeEvidence,
  type Context,
  type Result,
  type ResultCode,
  type TrustedEvidence,
  type ValidatedCommand,
  type ValidatedEvent,
  type ValidatedMessage,
  EnvelopeHeaderSchema,
  fail,
  isLegalRoute,
  isPageBridge,
  ok,
} from '../envelopes/envelope';
import {lookupCommand} from '../commands/catalog';
import type {CommandCatalogEntry, PayloadSchema} from '../commands/catalog';
import {lookupEvent} from '../events/catalog';
import type {EventCatalogEntry} from '../events/catalog';

// The authoritative header schema is strict, but a real envelope also carries
// `payload`, which is not a header field. Parsing therefore runs against a
// non-strict clone of the SAME shape, and unknown-key rejection is enforced
// separately against `ENVELOPE_KEYS` — which is itself derived from the schema
// shape, so the two can never drift apart.
const EnvelopeHeaderParseSchema = z.object(EnvelopeHeaderSchema.shape);

const FIELD_CODE: Record<string, ResultCode> = {
  protocol_version: 'PROTOCOL_VERSION_UNSUPPORTED',
  message_type: 'MESSAGE_TYPE_UNKNOWN',
  source: 'SOURCE_UNKNOWN',
  destination: 'DESTINATION_UNKNOWN',
  session_id: 'SESSION_MISBOUND',
  origin: 'ORIGIN_SPOOFED',
  nonce: 'NONCE_INVALID',
};

const UNMAPPED_HEADER_KEYS: ReadonlySet<string> = new Set(['discriminant']);

// `discriminant` is deliberately unmapped: a malformed discriminant is an
// envelope problem, while an unrecognized one is resolved by the catalog.
export function assertHeaderFieldCodes(
  codes: Record<string, ResultCode> = FIELD_CODE,
  headerKeys: readonly string[] = HEADER_KEYS,
): void {
  const known = new Set(headerKeys);
  for (const key of Object.keys(codes)) {
    if (!known.has(key)) throw new Error(`HEADER_FIELD_CODE_DRIFT:${key}`);
  }
  for (const key of headerKeys) {
    if (!UNMAPPED_HEADER_KEYS.has(key) && codes[key] === undefined) {
      throw new Error(`HEADER_FIELD_CODE_MISSING:${key}`);
    }
  }
}

function isRecordLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPlainContainer(value: object): boolean {
  const proto: unknown = Object.getPrototypeOf(value);
  const plain: unknown = Object.getPrototypeOf({});
  return proto === null || proto === plain;
}

// Bounded structural scan. It runs before serialization so that a hostile
// deeply-nested, very wide, circular, or non-JSON payload is rejected with a
// precise code instead of exhausting the stack or being mislabelled as
// oversized.
function inspectPayload(
  value: unknown,
  depth: number,
  seen: Set<object>,
  counter: {nodes: number},
): ResultCode | null {
  if (depth > MAX_PAYLOAD_DEPTH) return 'PAYLOAD_TOO_DEEP';
  counter.nodes += 1;
  if (counter.nodes > MAX_PAYLOAD_NODES) return 'PAYLOAD_OVERSIZED';

  if (value === null) return null;
  if (typeof value === 'string' || typeof value === 'boolean') return null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'NUMERIC_UNSAFE';
    // Integers past the safe range lose precision on the wire, which would
    // silently corrupt an id or a timestamp.
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
      return 'NUMERIC_UNSAFE';
    }
    return null;
  }
  // bigint, symbol, function and nested undefined never survive a JSON round
  // trip, so they cannot be accepted as evidence.
  if (typeof value !== 'object') return 'PAYLOAD_NOT_SERIALIZABLE';

  if (seen.has(value)) return 'PAYLOAD_NOT_SERIALIZABLE';
  seen.add(value);

  if (Array.isArray(value)) {
    for (const element of value) {
      const found = inspectPayload(element, depth + 1, seen, counter);
      if (found !== null) return found;
    }
    seen.delete(value);
    return null;
  }

  // Map, Set, Date, RegExp and class instances all survive structured clone
  // between extension contexts but are not JSON evidence. `Object.keys` on a
  // Map is empty, so without this guard their contents were never inspected
  // at all.
  if (!isPlainContainer(value)) return 'PAYLOAD_NOT_SERIALIZABLE';
  // Symbol-keyed properties are invisible to `Object.keys`, so reject them
  // rather than let them ride along unexamined.
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') return 'PAYLOAD_NOT_SERIALIZABLE';
  }
  for (const key of Object.keys(value)) {
    let member: unknown;
    try {
      member = Reflect.get(value, key);
    } catch {
      // A property whose getter throws must not escape the validator.
      return 'PAYLOAD_NOT_SERIALIZABLE';
    }
    const found = inspectPayload(member, depth + 1, seen, counter);
    if (found !== null) return found;
  }
  seen.delete(value);
  return null;
}

const encoder = new TextEncoder();

// Reached only after `inspectPayload` has proven the value is JSON evidence,
// so serialization cannot throw and cannot return undefined here.
function payloadByteLength(value: unknown): number {
  return encoder.encode(JSON.stringify(value)).length;
}

function readPayload(raw: Record<string, unknown>): unknown {
  if (Object.hasOwn(raw, 'payload')) return raw['payload'];
  return undefined;
}

function firstFieldCode(
  issues: readonly {path: readonly PropertyKey[]}[],
): ResultCode {
  for (const issue of issues) {
    const mapped = FIELD_CODE[String(issue.path[0])];
    if (mapped !== undefined) return mapped;
  }
  return 'ENVELOPE_MALFORMED';
}

function checkBridge(
  header: {
    source: Context;
    origin?: string | undefined;
    nonce?: string | undefined;
  },
  evidence: BridgeEvidence,
): Result<never> | null {
  if (
    header.origin === undefined ||
    header.origin !== evidence.observedOrigin
  ) {
    return fail('ORIGIN_SPOOFED', 'Origin claim was not confirmed.');
  }
  // The adapter hands over the identity values it observed; the contract makes
  // the decision, so no browser type crosses this boundary.
  if (
    !Object.is(evidence.observedWindowIdentity, evidence.expectedWindowIdentity)
  ) {
    return fail('SOURCE_IDENTITY_WRONG', 'Source identity was not confirmed.');
  }
  if (header.nonce === undefined || header.nonce !== evidence.sessionNonce) {
    return fail('NONCE_INVALID', 'Nonce was not confirmed.');
  }
  return null;
}

export function validateMessage(
  rawInput: unknown,
  evidence: TrustedEvidence,
): Result<ValidatedMessage> {
  if (!isRecordLike(rawInput) || Array.isArray(rawInput)) {
    return fail('ENVELOPE_MALFORMED', 'Message is not a record envelope.');
  }

  for (const key of Reflect.ownKeys(rawInput)) {
    if (typeof key !== 'string' || !ENVELOPE_KEYS.has(key)) {
      return fail(
        'UNKNOWN_KEY_REJECTED',
        'Envelope carries a key the protocol does not recognize.',
      );
    }
  }

  const parsed = EnvelopeHeaderParseSchema.safeParse(rawInput);
  if (!parsed.success) {
    return fail(
      firstFieldCode(parsed.error.issues),
      'Envelope header is malformed.',
    );
  }
  const header = parsed.data;

  // A route allowlist, not merely `source !== destination`. Without it a
  // content script could declare itself the service worker and be routed to a
  // privileged destination.
  if (!isLegalRoute(header.source, header.destination)) {
    return fail('ROUTING_MISMATCH', 'Route is not permitted.');
  }

  const bridge = isPageBridge(header.source, header.destination);
  if (bridge !== (evidence.kind === 'bridge')) {
    return fail(
      'EVIDENCE_MISSING',
      'Trusted evidence does not match the route class.',
    );
  }

  if (header.session_id !== evidence.expectedSessionId) {
    return fail(
      'SESSION_BINDING_MISMATCH',
      'Session binding does not match the active session.',
    );
  }

  if (header.source !== evidence.observedSource) {
    return fail('SOURCE_IDENTITY_WRONG', 'Source identity was not confirmed.');
  }

  if (evidence.kind === 'bridge') {
    const rejected = checkBridge(header, evidence);
    if (rejected !== null) return rejected;
  } else if (header.origin !== undefined || header.nonce !== undefined) {
    return fail(
      'BRIDGE_FIELD_FORBIDDEN',
      'Origin and nonce are only permitted on page-bridge traffic.',
    );
  }

  const payload = readPayload(rawInput);
  if (payload !== undefined) {
    const shape = inspectPayload(payload, 0, new Set<object>(), {nodes: 0});
    if (shape !== null) {
      return fail(shape, 'Payload is not acceptable protocol evidence.');
    }
    if (payloadByteLength(payload) > MAX_PAYLOAD_BYTES) {
      return fail('PAYLOAD_OVERSIZED', 'Payload exceeds the size bound.');
    }
  }

  const commandEntry = lookupCommand(header.discriminant);
  const eventEntry = lookupEvent(header.discriminant);
  if (commandEntry === undefined && eventEntry === undefined) {
    return fail(
      'DISCRIMINANT_UNKNOWN',
      'Discriminant is not in the protocol catalog.',
    );
  }

  if (header.message_type === 'command') {
    if (commandEntry === undefined) {
      return fail('MESSAGE_TYPE_MISMATCH', 'Discriminant is not a command.');
    }
    return resolveCommand(commandEntry, header, payload, evidence);
  }
  if (eventEntry === undefined) {
    return fail('MESSAGE_TYPE_MISMATCH', 'Discriminant is not an event.');
  }
  return resolveEvent(eventEntry, header, payload, evidence);
}

interface ParsedHeader {
  protocol_version: 1;
  source: Context;
  destination: Context;
  session_id: string;
  origin?: string | undefined;
  nonce?: string | undefined;
}

// The nonce is spent at the moment the message is authorized, not earlier: a
// message rejected for its payload must not burn the sender's nonce, while a
// replay of an otherwise valid message must be refused. `evidence.sessionNonce`
// has already been proven equal to the header nonce by `checkBridge`.
function spendNonce(
  sessionId: string,
  evidence: TrustedEvidence,
): Result<never> | null {
  if (evidence.kind !== 'bridge') return null;
  if (!evidence.nonceLedger.consume(sessionId, evidence.sessionNonce)) {
    return fail('NONCE_REPLAYED', 'Nonce was already used.');
  }
  return null;
}

function acceptPayload(
  schema: PayloadSchema | null,
  payload: unknown,
): Result<unknown> {
  if (schema === null) {
    return fail(
      'PAYLOAD_UNAVAILABLE',
      'Discriminant is reserved but no strict payload schema is installed.',
    );
  }
  const outcome = schema.safeParse(payload);
  if (!outcome.success) {
    return fail('PAYLOAD_INVALID', 'Payload failed its strict schema.');
  }
  return ok(outcome.data);
}

function resolveCommand(
  entry: CommandCatalogEntry,
  header: ParsedHeader,
  payload: unknown,
  evidence: TrustedEvidence,
): Result<ValidatedMessage> {
  const accepted = acceptPayload(entry.schema, payload);
  if (!accepted.ok) return accepted;
  const replayed = spendNonce(header.session_id, evidence);
  if (replayed !== null) return replayed;
  const validated: ValidatedCommand = {
    protocolVersion: header.protocol_version,
    messageType: 'command',
    source: header.source,
    destination: header.destination,
    sessionId: header.session_id,
    discriminant: entry.discriminant,
    payload: accepted.value,
    origin: header.origin,
    nonce: header.nonce,
  };
  return ok(validated);
}

function resolveEvent(
  entry: EventCatalogEntry,
  header: ParsedHeader,
  payload: unknown,
  evidence: TrustedEvidence,
): Result<ValidatedMessage> {
  const accepted = acceptPayload(entry.schema, payload);
  if (!accepted.ok) return accepted;
  const replayed = spendNonce(header.session_id, evidence);
  if (replayed !== null) return replayed;
  const validated: ValidatedEvent = {
    protocolVersion: header.protocol_version,
    messageType: 'event',
    source: header.source,
    destination: header.destination,
    sessionId: header.session_id,
    discriminant: entry.discriminant,
    payload: accepted.value,
    origin: header.origin,
    nonce: header.nonce,
  };
  return ok(validated);
}
