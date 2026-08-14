/**
 * Browser-neutral UI capability/projection contract seam (AD-18).
 *
 * This module defines the capability contract that UI composites and product
 * surfaces consume to decide behavior without inspecting Chrome availability,
 * IndexedDB, lifecycle globals, or DOM capabilities directly. It is the sole
 * seam between UI composition and the browser-neutral capability/projection
 * layer owned by `src/use-cases/projections/contract.ts`.
 *
 * Story 1.3 establishes the seam as a type-only contract; product screens and
 * lifecycle state are owned by later stories and must not be imported here.
 */
export interface UiCapabilityContract {
  /** Whether the current surface runs inside the extension (vs. Viewer). */
  readonly isExtensionSurface: boolean;
  /** Whether the current Viewer build has editing/export capabilities. */
  readonly viewerCanEdit: boolean;
  /** Whether the current surface has access to tab capture. */
  readonly supportsTabCapture: boolean;
  /** Whether the current surface has access to display media. */
  readonly supportsDisplayMedia: boolean;
}

/**
 * The default contract surface for a standalone Viewer with no Chrome
 * capabilities. Product surfaces receive a concrete contract from the
 * use-case projection layer; this default exists so composites can render in
 * isolation (tests, Viewer bootstrap) without touching Chrome globals.
 */
export const VIEWER_CAPABILITY_CONTRACT: UiCapabilityContract = {
  isExtensionSurface: false,
  viewerCanEdit: false,
  supportsTabCapture: false,
  supportsDisplayMedia: false,
} as const;
