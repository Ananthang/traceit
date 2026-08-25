import type { ConfigurationPort } from '../../domain/ports/configuration_port';
import { type CapturePreferences, DEFAULT_PREFERENCES } from '../../domain/configuration/model';

const STORAGE_KEY = 'traceit_capture_preferences';

export class ChromeStorageConfigurationAdapter implements ConfigurationPort {
  async loadPreferences(): Promise<CapturePreferences> {
    return new Promise((resolve) => {
      chrome.storage.local.get(STORAGE_KEY, (result) => {
        if (chrome.runtime.lastError || !result || !result[STORAGE_KEY]) {
          resolve({ ...DEFAULT_PREFERENCES });
          return;
        }
        
        // Merge with defaults to handle missing values in older profiles
        const stored = result[STORAGE_KEY] as Partial<CapturePreferences>;
        
        // Explicitly keep audio, networkBodies, typedValues off if they don't exist in stored
        // DO NOT silently migrate missing values to ON (AC-2.2 requirement)
        resolve({
          sessionTitleDraft: stored.sessionTitleDraft ?? DEFAULT_PREFERENCES.sessionTitleDraft,
          sessionContextDraft: stored.sessionContextDraft ?? DEFAULT_PREFERENCES.sessionContextDraft,
          video: stored.video ?? DEFAULT_PREFERENCES.video,
          audio: stored.audio ?? false,
          console: stored.console ?? DEFAULT_PREFERENCES.console,
          networkMetadata: stored.networkMetadata ?? DEFAULT_PREFERENCES.networkMetadata,
          networkBodies: stored.networkBodies ?? false,
          typedValues: stored.typedValues ?? false,
          userActions: stored.userActions ?? DEFAULT_PREFERENCES.userActions,
        });
      });
    });
  }

  async savePreferences(prefs: CapturePreferences): Promise<void> {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [STORAGE_KEY]: prefs }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message ?? 'Failed to save preferences'));
        } else {
          resolve();
        }
      });
    });
  }

  subscribeToChanges(callback: (prefs: CapturePreferences) => void): () => void {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
      if (areaName === 'local' && changes[STORAGE_KEY]) {
        const newValue = changes[STORAGE_KEY].newValue as CapturePreferences | undefined;
        if (newValue) {
          callback(newValue);
        } else {
          callback({ ...DEFAULT_PREFERENCES });
        }
      }
    };
    
    chrome.storage.onChanged.addListener(listener);
    return () => {
      chrome.storage.onChanged.removeListener(listener);
    };
  }
}
