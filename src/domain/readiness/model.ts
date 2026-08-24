/**
 * Represents the discriminated readiness state for the trace session.
 *
 * Components must not infer state; they must rely on this explicit canonical projection.
 */
export type ReadinessState =
  | { kind: 'checking' }
  | { kind: 'ready' }
  | { kind: 'permission_required'; blocker: PermissionBlocker }
  | { kind: 'unsupported_or_restricted'; blocker: RestrictedBlocker }
  | { kind: 'storage_unsafe'; blocker: StorageBlocker };

export interface PermissionBlocker {
  type: 'permission_required';
  missingPermissions: string[];
  correctiveAction: 'request_permissions';
}

export interface RestrictedBlocker {
  type: 'unsupported_url' | 'restricted_page' | 'missing_api';
  reason: string;
}

export interface StorageBlocker {
  type: 'insufficient_headroom' | 'estimation_unavailable';
  reason: string;
}

/**
 * The tester-facing target identity: the tab's own title alongside a
 * sanitized host/domain classification. Never carries a full origin/path —
 * only what sanitizeTarget already permits (NFR-36).
 */
export interface TabTarget {
  title: string;
  host: string;
}

/**
 * Sanitizes the target URL to a policy-permitted host/domain classification.
 * Never persists a full origin when a sanitized host is sufficient (NFR-36).
 */
export function sanitizeTarget(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'chrome:') {
      return `chrome://${parsed.hostname}`;
    }
    if (parsed.protocol === 'chrome-extension:') {
      return `chrome-extension://${parsed.hostname}`;
    }
    // Hostless schemes (about:, data:, blob:, ...) have no `host`; fall back
    // to the protocol so a valid-but-hostless URL never renders as blank.
    return parsed.host || parsed.protocol;
  } catch {
    // If it's not a valid URL (e.g. invalid format or empty), return as-is
    return url;
  }
}
