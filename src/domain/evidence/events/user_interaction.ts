import type { EventMetadata } from './model';

export type UserActionType = 'click' | 'submit' | 'scroll';

export interface TargetDescriptor {
  role?: string | undefined;
  accessibleName?: string | undefined; // Bounded, truncated if necessary
  nodeName: string; // e.g. 'BUTTON', 'INPUT'
  type?: string;    // e.g. 'submit', 'text' (exclude password/file)
  value?: string;   // Typed values if allowed and non-sensitive
}

export interface UserActionPayload {
  action: UserActionType;
  target?: TargetDescriptor;
  scrollDetails?: { top: number, left: number };
}

export interface UserActionEvent {
  id: string;
  type: 'action';
  metadata: EventMetadata;
  payload: UserActionPayload;
}

export type NavigationType = 'load' | 'reload' | 'pushState' | 'replaceState' | 'popstate' | 'hashchange';

export interface NavigationPayload {
  navigationType: NavigationType;
  url: string; // Sanitized URL
  title?: string;
}

export interface NavigationEvent {
  id: string;
  type: 'navigation';
  metadata: EventMetadata;
  payload: NavigationPayload;
}

export interface MarkerPayload {
  note?: string;
}

export interface MarkerEvent {
  id: string;
  type: 'marker';
  metadata: EventMetadata;
  payload: MarkerPayload;
}
