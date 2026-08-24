/**
 * Interim single owner for the preflight storage-pressure threshold.
 * Story 1.19 adds full journal/runtime storage-pressure handling and takes
 * over this value; readiness consumes it rather than defining its own copy.
 */
export const MINIMUM_STORAGE_HEADROOM_BYTES = 50 * 1024 * 1024;
