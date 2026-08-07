import {
  assertCatalogClosed,
  assertOwningStories,
  assertStrictPayloadSchema,
} from '../commands/catalog';
import type {PayloadSchema} from '../commands/catalog';

export const EVENT_DISCRIMINANTS = [
  'session.stateChanged',
  'stream.healthChanged',
  'events.batchAcknowledged',
  'media.chunkStored',
  'session.limitWarning',
  'session.finalized',
  'archive.progressed',
] as const;

export type EventDiscriminant = (typeof EVENT_DISCRIMINANTS)[number];

const EVENT_DISCRIMINANT_SET: ReadonlySet<string> = new Set<string>(
  EVENT_DISCRIMINANTS,
);

function isEventDiscriminant(value: string): value is EventDiscriminant {
  return EVENT_DISCRIMINANT_SET.has(value);
}

export interface EventCatalogEntry {
  readonly discriminant: EventDiscriminant;
  readonly owningStory: string;
  readonly schema: PayloadSchema | null;
}

interface MutableEventEntry {
  readonly discriminant: EventDiscriminant;
  readonly owningStory: string;
  schema: PayloadSchema | null;
}

function defineEventCatalog(): Record<EventDiscriminant, MutableEventEntry> {
  return {
    'session.stateChanged': {
      discriminant: 'session.stateChanged',
      owningStory: '1.7',
      schema: null,
    },
    'stream.healthChanged': {
      discriminant: 'stream.healthChanged',
      owningStory: '1.15',
      schema: null,
    },
    'events.batchAcknowledged': {
      discriminant: 'events.batchAcknowledged',
      owningStory: '1.13',
      schema: null,
    },
    'media.chunkStored': {
      discriminant: 'media.chunkStored',
      owningStory: '1.12',
      schema: null,
    },
    'session.limitWarning': {
      discriminant: 'session.limitWarning',
      owningStory: '1.18',
      schema: null,
    },
    'session.finalized': {
      discriminant: 'session.finalized',
      owningStory: '1.17',
      schema: null,
    },
    'archive.progressed': {
      discriminant: 'archive.progressed',
      owningStory: '2.4',
      schema: null,
    },
  };
}

const eventCatalog = defineEventCatalog();

export function lookupEvent(
  discriminant: string,
): EventCatalogEntry | undefined {
  if (!isEventDiscriminant(discriminant)) return undefined;
  const entry = eventCatalog[discriminant];
  return Object.freeze({
    discriminant: entry.discriminant,
    owningStory: entry.owningStory,
    schema: entry.schema,
  });
}

export function eventDiscriminants(): readonly EventDiscriminant[] {
  return EVENT_DISCRIMINANTS;
}

export function installEventPayloadSchema(
  discriminant: EventDiscriminant,
  schema: PayloadSchema,
): void {
  if (!isEventDiscriminant(discriminant)) {
    throw new Error(`EVENT_DISCRIMINANT_UNKNOWN:${String(discriminant)}`);
  }
  assertStrictPayloadSchema(schema);
  const entry = eventCatalog[discriminant];
  if (entry.schema !== null) {
    throw new Error(`EVENT_SCHEMA_ALREADY_INSTALLED:${discriminant}`);
  }
  entry.schema = schema;
}

export function resetEventPayloadSchema(discriminant: EventDiscriminant): void {
  if (!isEventDiscriminant(discriminant)) {
    throw new Error(`EVENT_DISCRIMINANT_UNKNOWN:${String(discriminant)}`);
  }
  eventCatalog[discriminant].schema = null;
}

export function assertEventCatalogClosed(): void {
  assertCatalogClosed(
    eventCatalog,
    EVENT_DISCRIMINANTS,
    'EVENT_CATALOG_LEAK',
    'EVENT_CATALOG_DRIFT',
  );
  assertOwningStories(eventCatalog, 'EVENT_CATALOG_UNOWNED');
}
