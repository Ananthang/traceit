import type { CapturePreferences } from '../configuration/model';

export interface ConfigurationPort {
  /**
   * Loads the user's capture preferences from durable storage.
   */
  loadPreferences(): Promise<CapturePreferences>;

  /**
   * Saves the user's capture preferences to durable storage.
   */
  savePreferences(prefs: CapturePreferences): Promise<void>;
  
  /**
   * Subscribes to preference changes.
   */
  subscribeToChanges(callback: (prefs: CapturePreferences) => void): () => void;
}
