import type { ReadinessPort } from '../../../domain/ports/readiness_port';
import { sanitizeTarget, type TabTarget } from '../../../domain/readiness/model';

// Content scripts cannot be injected into these origins under any policy;
// they are always restricted, never merely "not yet permitted".
const RESTRICTED_URL_PREFIXES = [
  'chrome://',
  'chrome-extension://',
  'edge://',
  'about:',
  'https://chrome.google.com/webstore',
];

// The capability-audited set this extension can ever hold, mirroring
// `public/manifest.json`'s `permissions` list. Chrome's permission APIs
// require this exact literal-union type; rather than asserting an unchecked
// cast from caller-supplied strings, unknown names are filtered out so only
// audited permissions are ever checked or requested (AD-2, NFR-37).
const KNOWN_MANIFEST_PERMISSIONS = new Set<string>([
  'storage',
  'offscreen',
  'activeTab',
  'scripting',
  'tabCapture',
]);

function toManifestPermissions(permissions: string[]): chrome.runtime.ManifestPermission[] {
  return permissions.filter(
    (permission): permission is chrome.runtime.ManifestPermission =>
      KNOWN_MANIFEST_PERMISSIONS.has(permission),
  );
}

export class ChromeReadinessAdapter implements ReadinessPort {
  async probeCurrentTab(): Promise<TabTarget | { error: 'restricted' | 'unavailable' }> {
    try {
      if (!chrome?.tabs?.query) {
        return { error: 'unavailable' };
      }

      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const currentTab = tabs[0];

      if (!currentTab || !currentTab.url) {
        return { error: 'unavailable' };
      }

      const url = currentTab.url;
      if (RESTRICTED_URL_PREFIXES.some((prefix) => url.startsWith(prefix))) {
        return { error: 'restricted' };
      }

      return { title: currentTab.title ?? '', host: sanitizeTarget(url) };
    } catch {
      return { error: 'unavailable' };
    }
  }

  async probePermissions(permissions: string[]): Promise<boolean> {
    try {
      if (!chrome?.permissions?.contains) return false;
      return await chrome.permissions.contains({
        permissions: toManifestPermissions(permissions),
      });
    } catch {
      return false;
    }
  }

  async requestPermissions(permissions: string[]): Promise<boolean> {
    try {
      if (!chrome?.permissions?.request) return false;
      return await chrome.permissions.request({
        permissions: toManifestPermissions(permissions),
      });
    } catch {
      return false;
    }
  }

  subscribeToChanges(callback: () => void): () => void {
    const listener = () => callback();

    // Subscribe to permission changes
    if (chrome?.permissions?.onAdded) {
      chrome.permissions.onAdded.addListener(listener);
    }
    if (chrome?.permissions?.onRemoved) {
      chrome.permissions.onRemoved.addListener(listener);
    }

    // Subscribe to tab activation and updates
    if (chrome?.tabs?.onActivated) {
      chrome.tabs.onActivated.addListener(listener);
    }
    if (chrome?.tabs?.onUpdated) {
      chrome.tabs.onUpdated.addListener(listener);
    }

    return () => {
      if (chrome?.permissions?.onAdded) {
        chrome.permissions.onAdded.removeListener(listener);
      }
      if (chrome?.permissions?.onRemoved) {
        chrome.permissions.onRemoved.removeListener(listener);
      }
      if (chrome?.tabs?.onActivated) {
        chrome.tabs.onActivated.removeListener(listener);
      }
      if (chrome?.tabs?.onUpdated) {
        chrome.tabs.onUpdated.removeListener(listener);
      }
    };
  }
}
