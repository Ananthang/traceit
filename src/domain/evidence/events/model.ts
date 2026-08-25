export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

export interface SerializedArgument {
  type: 'string' | 'number' | 'boolean' | 'null' | 'undefined' | 'bigint' | 'symbol' | 'function' | 'object';
  value: any; // Stringified, truncated, or primitive representation
  truncated?: boolean;
}

export interface SourceContext {
  url?: string;
  line?: number;
  column?: number;
  stack?: string;
  available: boolean;
}

export interface ConsoleEventPayload {
  level: ConsoleLevel;
  args: SerializedArgument[];
  context: SourceContext;
}

export interface EventMetadata {
  sessionId: string;
  sessionOffset: number; // Monotonic offset
  producerId: string;
  producerSequence: number;
  calibrationId: string;
  sourceEpoch: number;
  eventType: string;
}

export interface ConsoleEvent {
  id: string; // UUID
  type: 'console';
  metadata: EventMetadata;
  payload: ConsoleEventPayload;
}

import type { NetworkEvent } from './network';
import type { UserActionEvent, NavigationEvent, MarkerEvent } from './user_interaction';
import type { MediaChunkEvent } from '../media';

export type TraceEvent = ConsoleEvent | NetworkEvent | UserActionEvent | NavigationEvent | MarkerEvent | MediaChunkEvent;
