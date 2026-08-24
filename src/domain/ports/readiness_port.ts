import type { TabTarget } from '../readiness/model';

/**
 * Port for probing browser capabilities and permissions without side effects.
 */
export interface ReadinessPort {
  /**
   * Probes the current active tab or eligible source.
   * Resolves to the tab's title plus a sanitized host, or an error state if unavailable.
   */
  probeCurrentTab(): Promise<TabTarget | { error: 'restricted' | 'unavailable' }>;

  /**
   * Checks if the specified Chrome permissions are granted.
   * @param permissions Array of permission names (e.g., 'tabs', 'activeTab')
   */
  probePermissions(permissions: string[]): Promise<boolean>;

  /**
   * Requests the specified Chrome permissions, prompting the user if necessary.
   * @param permissions Array of permission names to request.
   * @returns Whether the permissions were granted.
   */
  requestPermissions(permissions: string[]): Promise<boolean>;

  /**
   * Subscribes to readiness-related changes (e.g. permission changes, tab navigations).
   * @param callback Function called when state may have changed.
   * @returns A function to unsubscribe.
   */
  subscribeToChanges(callback: () => void): () => void;
}
