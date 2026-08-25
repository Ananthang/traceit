import type { EventMetadata } from './model';

export type NetworkEventType = 'fetch' | 'xhr';
export type NetworkOutcome = 'success' | 'error' | 'abort' | 'timeout';
export type BodyStatus = 'available' | 'excluded' | 'truncated' | 'unavailable';

export interface SanitizedHeader {
  name: string;
  value: string;
  redacted?: boolean;
}

export interface NetworkEventPayload {
  api: NetworkEventType;
  method: string;
  url: string; // Sanitized
  status?: number;
  outcome: NetworkOutcome;
  requestHeaders: SanitizedHeader[];
  responseHeaders: SanitizedHeader[];
  requestBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  responseBody?: { status: BodyStatus; data?: string | undefined; size: number; reason?: string | undefined };
  startTime: number;
  endTime: number;
}

export interface NetworkEvent {
  id: string;
  type: 'network';
  metadata: EventMetadata;
  payload: NetworkEventPayload;
}

export const NETWORK_COVERAGE_DISCLOSURE = 
  "Network capture excludes WebSockets, some cross-origin and service-worker requests, " +
  "and limits payload bodies to 256KiB per request and 10MiB per session. " +
  "Only specific content-types are captured. Secrets and credentials are redacted.";
