/**
 * Disclosure Policy Owner (Story 1.6 / Architecture Compliance).
 *
 * Owns data disclosure projections, sensitivity risk statements, local storage
 * and export notices, and per-class privacy disclosures.
 */

import type { DataClass } from '../data_inventory';
import { DATA_INVENTORY } from '../data_inventory';

export interface DisclosureProjection {
  readonly localStorageAndExportStatement: string;
  readonly sensitivityRiskStatement: string;
  readonly classDisclosures: readonly ClassDisclosure[];
}

export interface ClassDisclosure {
  readonly dataClass: DataClass;
  readonly title: string;
  readonly purpose: string;
  readonly defaultState: 'on' | 'off';
  readonly persistence: string;
  readonly transmission: string;
  readonly thirdParty: string;
  readonly retention: string;
  readonly humanAccess: string;
  readonly sensitivityNotice?: string;
}

export const GENERAL_DISCLOSURE_STATEMENTS = Object.freeze({
  localStorageAndExport:
    "All captured data is stored strictly locally in your browser's IndexedDB. TraceIt does not automatically transmit this data anywhere. You have full control to review the data and explicitly export it.",
  sensitivityRisk:
    'Captured data may contain sensitive information visible on screen, in audio, or within network requests (like tokens or PII). Please redact sensitive information in Review before sharing exports.',
});

const CLASS_TITLES: Record<DataClass, string> = {
  video: 'Video Recording',
  audio: 'Audio Recording',
  console: 'Console Logs',
  networkMetadata: 'Network Metadata',
  networkBodies: 'Network Request/Response Bodies',
  userActions: 'User Interaction Actions',
};

const CLASS_SENSITIVITY_NOTICES: Partial<Record<DataClass, string>> = {
  video: 'May record passwords, private chats, or confidential content visible on the screen.',
  audio: 'May record background conversations and confidential speech.',
  networkBodies: 'May contain API keys, session tokens, passwords, and personal information in request/response payloads.',
  userActions: 'May record typed keystrokes, form submissions, and navigational history.',
};

export const HIGH_RISK_DATA_CLASSES: readonly DataClass[] = Object.freeze(
  (Object.keys(CLASS_SENSITIVITY_NOTICES) as DataClass[])
);

export function projectClassDisclosure(dataClass: DataClass): ClassDisclosure {
  const entry = DATA_INVENTORY[dataClass];
  if (!entry) {
    throw new Error(`UNKNOWN_DATA_CLASS:${dataClass}`);
  }

  return {
    dataClass,
    title: CLASS_TITLES[dataClass] ?? dataClass,
    purpose: entry.purpose,
    defaultState: entry.defaultState,
    persistence: entry.persistence,
    transmission: entry.transmission,
    thirdParty: entry.thirdParty,
    retention: entry.retention,
    humanAccess: entry.humanAccess,
    ...(CLASS_SENSITIVITY_NOTICES[dataClass]
      ? { sensitivityNotice: CLASS_SENSITIVITY_NOTICES[dataClass] }
      : {}),
  };
}

export function projectDisclosure(dataClasses: readonly DataClass[]): DisclosureProjection {
  return {
    localStorageAndExportStatement: GENERAL_DISCLOSURE_STATEMENTS.localStorageAndExport,
    sensitivityRiskStatement: GENERAL_DISCLOSURE_STATEMENTS.sensitivityRisk,
    classDisclosures: dataClasses.map(projectClassDisclosure),
  };
}
