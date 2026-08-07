import {z} from 'zod';

export const COMMAND_DISCRIMINANTS = [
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
] as const;

export type CommandDiscriminant = (typeof COMMAND_DISCRIMINANTS)[number];

const COMMAND_DISCRIMINANT_SET: ReadonlySet<string> = new Set<string>(
  COMMAND_DISCRIMINANTS,
);

function isCommandDiscriminant(value: string): value is CommandDiscriminant {
  return COMMAND_DISCRIMINANT_SET.has(value);
}

export type PayloadSchema = z.ZodType;

export interface CommandCatalogEntry {
  readonly discriminant: CommandDiscriminant;
  readonly owningStory: string;
  readonly schema: PayloadSchema | null;
}

interface MutableCatalogEntry {
  readonly discriminant: CommandDiscriminant;
  readonly owningStory: string;
  schema: PayloadSchema | null;
}

// A reserved discriminant may only ever be given a STRICT object schema. A
// permissive schema (`z.object`, a passthrough, a catch-all record) would
// silently strip unknown keys one layer below the envelope guard and defeat
// the fail-closed contract the error text promises (AC 2).
export function assertStrictPayloadSchema(schema: PayloadSchema): void {
  if (!(schema instanceof z.ZodObject)) {
    throw new Error('PAYLOAD_SCHEMA_NOT_OBJECT');
  }
  if (!(schema.def.catchall instanceof z.ZodNever)) {
    throw new Error('PAYLOAD_SCHEMA_NOT_STRICT');
  }
}

function defineCommandCatalog(): Record<
  CommandDiscriminant,
  MutableCatalogEntry
> {
  return {
    'session.start': {
      discriminant: 'session.start',
      owningStory: '1.8',
      schema: null,
    },
    'session.pause': {
      discriminant: 'session.pause',
      owningStory: '1.16',
      schema: null,
    },
    'session.resume': {
      discriminant: 'session.resume',
      owningStory: '1.16',
      schema: null,
    },
    'session.stop': {
      discriminant: 'session.stop',
      owningStory: '1.17',
      schema: null,
    },
    'session.recover': {
      discriminant: 'session.recover',
      owningStory: '1.20',
      schema: null,
    },
    'hud.focus': {discriminant: 'hud.focus', owningStory: '1.14', schema: null},
    'events.appendBatch': {
      discriminant: 'events.appendBatch',
      owningStory: '1.9',
      schema: null,
    },
    'media.finalize': {
      discriminant: 'media.finalize',
      owningStory: '1.12',
      schema: null,
    },
    'review.applyChange': {
      discriminant: 'review.applyChange',
      owningStory: '1.22',
      schema: null,
    },
    'archive.export': {
      discriminant: 'archive.export',
      owningStory: '2.3',
      schema: null,
    },
  };
}

const commandCatalog = defineCommandCatalog();

// Returns a frozen snapshot, never the live entry: handing back the singleton
// let any caller write `lookupCommand(d).schema = loose` and defeat the
// fail-closed guarantee.
export function lookupCommand(
  discriminant: string,
): CommandCatalogEntry | undefined {
  if (!isCommandDiscriminant(discriminant)) return undefined;
  const entry = commandCatalog[discriminant];
  return Object.freeze({
    discriminant: entry.discriminant,
    owningStory: entry.owningStory,
    schema: entry.schema,
  });
}

export function commandDiscriminants(): readonly CommandDiscriminant[] {
  return COMMAND_DISCRIMINANTS;
}

export function installCommandPayloadSchema(
  discriminant: CommandDiscriminant,
  schema: PayloadSchema,
): void {
  if (!isCommandDiscriminant(discriminant)) {
    throw new Error(`COMMAND_DISCRIMINANT_UNKNOWN:${String(discriminant)}`);
  }
  assertStrictPayloadSchema(schema);
  const entry = commandCatalog[discriminant];
  if (entry.schema !== null) {
    throw new Error(`COMMAND_SCHEMA_ALREADY_INSTALLED:${discriminant}`);
  }
  entry.schema = schema;
}

export function resetCommandPayloadSchema(
  discriminant: CommandDiscriminant,
): void {
  if (!isCommandDiscriminant(discriminant)) {
    throw new Error(`COMMAND_DISCRIMINANT_UNKNOWN:${String(discriminant)}`);
  }
  commandCatalog[discriminant].schema = null;
}

export function assertCatalogClosed(
  catalog: Record<string, {discriminant: string}>,
  discriminants: readonly string[],
  leakLabel: string,
  driftLabel: string,
): void {
  const entries = Object.entries(catalog).sort(([a], [b]) => (a < b ? -1 : 1));
  const expected = [...discriminants].sort();
  if (entries.length > expected.length) {
    throw new Error(`${leakLabel}:extra:${entries.length}`);
  }
  if (entries.length < expected.length) {
    throw new Error(`${leakLabel}:missing:${entries.length}`);
  }
  for (const [index, [key, entry]] of entries.entries()) {
    const want = String(expected[index]);
    if (key !== want) {
      throw new Error(`${driftLabel}:${key}:${want}`);
    }
    // An entry keyed 'session.start' whose own discriminant field reads
    // 'archive.export' used to pass closure cleanly, because only the key set
    // was compared.
    if (entry.discriminant !== key) {
      throw new Error(`${driftLabel}:${key}:${entry.discriminant}`);
    }
  }
}

export function assertOwningStories(
  catalog: Record<string, {owningStory: string}>,
  label: string,
): void {
  for (const [key, entry] of Object.entries(catalog)) {
    if (entry.owningStory.length === 0) {
      throw new Error(`${label}:${key}`);
    }
  }
}

export function assertCommandCatalogClosed(): void {
  assertCatalogClosed(
    commandCatalog,
    COMMAND_DISCRIMINANTS,
    'COMMAND_CATALOG_LEAK',
    'COMMAND_CATALOG_DRIFT',
  );
  assertOwningStories(commandCatalog, 'COMMAND_CATALOG_UNOWNED');
}
