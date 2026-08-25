import type { TargetDescriptor } from '../domain/evidence/events/user_interaction';

export interface TypedValuePolicy {
  allowTypedValues?: boolean;
  isConsented?: boolean;
  consentRevision?: number;
}

export function sanitizeNavigationUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl, 'https://localhost');
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return rawUrl.split('?')[0]!.split('#')[0]!;
  }
}

export function deriveTargetDescriptor(el: Element, policy?: TypedValuePolicy): TargetDescriptor {
  const nodeName = el.nodeName;
  const role = el.getAttribute('role') || undefined;
  
  let type: string | undefined;
  let value: string | undefined;

  if (el instanceof HTMLInputElement) {
    type = el.type.toLowerCase();
    if (type !== 'password' && type !== 'file') {
      if (policy?.allowTypedValues && policy?.isConsented) {
        value = el.value.substring(0, 50);
      }
    }
  }

  // Derive accessible name from ARIA attributes (aria-label, aria-labelledby, title, alt)
  // Never fall back to uncontrolled textContent per AC-14.7 / NFR-36.
  let accessibleName: string | undefined =
    el.getAttribute('aria-label') ||
    (el.getAttribute('aria-labelledby') && typeof document !== 'undefined'
      ? document.getElementById(el.getAttribute('aria-labelledby')!)?.getAttribute('aria-label') ||
        document.getElementById(el.getAttribute('aria-labelledby')!)?.getAttribute('title') ||
        undefined
      : undefined) ||
    el.getAttribute('title') ||
    el.getAttribute('alt') ||
    undefined;

  if (accessibleName) {
    accessibleName = accessibleName.trim().substring(0, 100);
    if (!accessibleName) accessibleName = undefined;
  }

  return {
    nodeName,
    role,
    accessibleName,
    ...(type && { type }),
    ...(value && { value })
  };
}
